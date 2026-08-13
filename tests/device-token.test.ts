import { describe, expect, test } from "bun:test";
import { hashDeviceToken, issueDeviceToken, readBearerToken, tokenHashesMatch } from "../server/auth/device-token";

describe("device tokens", () => {
  const pepper = "a-secure-test-pepper-that-is-longer-than-32-characters";

  test("issues opaque tokens and stores only a stable hash", () => {
    const token = issueDeviceToken();
    const hash = hashDeviceToken(token, pepper);
    expect(token).not.toContain(hash);
    expect(hash).toHaveLength(64);
    expect(tokenHashesMatch(hash, hashDeviceToken(token, pepper))).toBe(true);
  });

  test("accepts only a bearer token", () => {
    const token = issueDeviceToken();
    expect(readBearerToken(`Bearer ${token}`)).toBe(token);
    expect(readBearerToken(token)).toBeNull();
  });
});
