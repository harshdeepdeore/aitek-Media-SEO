// Signed admin session tokens.
// Uses only Web Crypto so it runs in middleware (Edge) and in Node route handlers.

export const SESSION_COOKIE = "admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

const VERSION = "v1";
const MIN_SECRET_LENGTH = 32;
const CLOCK_SKEW_SECONDS = 60;

const encoder = new TextEncoder();

interface SessionPayload {
  sub: "admin";
  iat: number;
  exp: number;
}

// Returns null when the secret is missing or too short, so callers fail closed.
async function getKey(): Promise<CryptoKey | null> {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) return null;

  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function toBase64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export async function createSessionToken(): Promise<string | null> {
  const key = await getKey();
  if (!key) return null;

  const iat = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = { sub: "admin", iat, exp: iat + SESSION_TTL_SECONDS };
  const body = `${VERSION}.${toBase64Url(encoder.encode(JSON.stringify(payload)))}`;
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(body));

  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;

  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== VERSION) return false;

  const key = await getKey();
  if (!key) return false;

  try {
    const [version, encodedPayload, encodedSignature] = parts;

    const signatureIsValid = await crypto.subtle.verify(
      "HMAC",
      key,
      fromBase64Url(encodedSignature),
      encoder.encode(`${version}.${encodedPayload}`)
    );
    if (!signatureIsValid) return false;

    const payload = JSON.parse(
      new TextDecoder().decode(fromBase64Url(encodedPayload))
    ) as Partial<SessionPayload>;
    const now = Math.floor(Date.now() / 1000);

    return (
      payload.sub === "admin" &&
      typeof payload.iat === "number" &&
      typeof payload.exp === "number" &&
      payload.iat <= now + CLOCK_SKEW_SECONDS &&
      payload.exp > now
    );
  } catch {
    return false;
  }
}
