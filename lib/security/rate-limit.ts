// Rate limit rules, independent of where the counters are stored.
// Counters must live in shared storage (see mongo-limit-store.ts): serverless instances
// do not share memory, so an in-memory counter would not limit anything.

export interface Hit {
  count: number;
  resetAt: number; // milliseconds since the epoch
}

export interface LimitStore {
  // Atomically adds one to the counter, starting a new window if the old one has ended.
  hit(key: string, windowMs: number): Promise<Hit>;
  // Takes back one hit.
  undo(key: string): Promise<void>;
  clear(key: string): Promise<void>;
}

export interface Rule {
  key: string;
  limit: number;
  windowMs: number;
}

export type Decision = { allowed: true } | { allowed: false; retryAfterSeconds: number };

const MINUTE = 60_000;

// Failed sign-ins. The second rule covers attempts spread across many addresses.
export const LOGIN_LIMITS = {
  perClient: { limit: 5, windowMs: 15 * MINUTE },
  everyone: { limit: 50, windowMs: 15 * MINUTE },
};

// Enquiries. The second rule protects the mailbox and database from a distributed flood.
export const CONTACT_LIMITS = {
  perClient: { limit: 5, windowMs: 10 * MINUTE },
  everyone: { limit: 60, windowMs: 60 * MINUTE },
};

// Counts one attempt against each rule in turn and stops at the first that is full, so a
// blocked client does not go on using up the shared allowance. A refused attempt does not
// extend the window.
export async function consume(store: LimitStore, rules: Rule[], now = Date.now()): Promise<Decision> {
  for (const rule of rules) {
    const { count, resetAt } = await store.hit(rule.key, rule.windowMs);
    if (count > rule.limit) {
      return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now) / 1000)) };
    }
  }
  return { allowed: true };
}

export type LoginOutcome =
  | { result: "ok" }
  | { result: "invalid" }
  | { result: "locked"; retryAfterSeconds: number }
  | { result: "unavailable" };

// Runs the password check only while the limits allow it. The attempt is counted before the
// check, so parallel requests cannot slip past. A correct password gives the attempt back.
// If the counters cannot be read, sign-in is refused.
export async function guardLogin(
  store: LimitStore,
  clientKey: string,
  checkCredentials: () => boolean
): Promise<LoginOutcome> {
  const perClient = `login:client:${clientKey}`;
  const everyone = "login:everyone";

  let decision: Decision;
  try {
    decision = await consume(store, [
      { key: perClient, ...LOGIN_LIMITS.perClient },
      { key: everyone, ...LOGIN_LIMITS.everyone },
    ]);
  } catch (error) {
    console.error("Login rate limit unavailable:", error);
    return { result: "unavailable" };
  }

  if (!decision.allowed) return { result: "locked", retryAfterSeconds: decision.retryAfterSeconds };
  if (!checkCredentials()) return { result: "invalid" };

  try {
    await store.clear(perClient);
    await store.undo(everyone);
  } catch (error) {
    console.error("Login rate limit could not be reset:", error);
  }
  return { result: "ok" };
}

// Enquiries are still accepted if the counters cannot be read: losing a real customer
// message is worse than a short gap in limiting.
export async function allowEnquiry(store: LimitStore, clientKey: string): Promise<Decision> {
  try {
    return await consume(store, [
      { key: `contact:client:${clientKey}`, ...CONTACT_LIMITS.perClient },
      { key: "contact:everyone", ...CONTACT_LIMITS.everyone },
    ]);
  } catch (error) {
    console.error("Contact rate limit unavailable:", error);
    return { allowed: true };
  }
}
