import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const TOKEN_BYTES = 32;

export function issueDeviceToken(): string {
  return randomBytes(TOKEN_BYTES).toString("base64url");
}

export function hashDeviceToken(token: string, pepper = process.env.DEVICE_TOKEN_PEPPER): string {
  if (!pepper || pepper.length < 32) {
    throw new Error("DEVICE_TOKEN_PEPPER must contain at least 32 characters.");
  }
  return createHash("sha256").update(`${pepper}:${token}`).digest("hex");
}

export function tokenHashesMatch(left: string, right: string): boolean {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function readBearerToken(header: string | undefined): string | null {
  const match = header?.match(/^Bearer\s+([A-Za-z0-9_-]{40,})$/i);
  return match?.[1] ?? null;
}
