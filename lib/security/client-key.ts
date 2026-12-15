// Identifies the caller for rate limiting without storing their IP address.

import { createHmac } from "node:crypto";

// Vercel sets these headers itself and overwrites anything the client sends. Behind a
// different host they can be forged, which is why every limit also has a shared rule.
export function clientIp(headers: { get(name: string): string | null }): string {
  const ip = headers.get("x-real-ip") || headers.get("x-forwarded-for")?.split(",")[0] || "";
  return ip.trim() || "unknown";
}

export function clientKey(headers: { get(name: string): string | null }): string {
  const secret = process.env.ADMIN_SESSION_SECRET || "rate-limit";
  return createHmac("sha256", secret).update(clientIp(headers)).digest("hex").slice(0, 32);
}
