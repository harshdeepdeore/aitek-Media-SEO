// Server settings that choose between the current system and Firebase.
// Both default to the current system, so nothing changes until they are set.

function choose<T extends string>(name: string, value: string | undefined, allowed: readonly T[]): T {
  if (!value) return allowed[0];
  if ((allowed as readonly string[]).includes(value)) return value as T;
  // A typo must not silently fall back to the other system.
  throw new Error(`${name} must be one of: ${allowed.join(", ")}`);
}

export const dataBackend = () => choose("DATA_BACKEND", process.env.DATA_BACKEND, ["mongodb", "firestore"] as const);

export const authProvider = () => choose("AUTH_PROVIDER", process.env.AUTH_PROVIDER, ["password", "firebase"] as const);
