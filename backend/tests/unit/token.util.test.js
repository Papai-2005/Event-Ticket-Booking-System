import { describe, expect, it } from "@jest/globals";
import {
  generateAccessToken,
  verifyAccessToken
} from "../../src/utils/token.util.js";

describe("Token Utility", () => {
  it("should generate a valid access token", () => {
    const token = generateAccessToken({
      id: "user-123",
      role: "USER"
    });

    expect(typeof token).toBe("string");
    expect(token.length).toBeGreaterThan(0);
  });

  it("should verify a valid token and return its payload", () => {
    const token = generateAccessToken({
      id: "user-123",
      role: "USER"
    });

    const decoded = verifyAccessToken(token);

    expect(decoded.id).toBe("user-123");
    expect(decoded.role).toBe("USER");
  });

  it("should reject an invalid token", () => {
    expect(() => verifyAccessToken("invalid.token.value")).toThrow(
      "Invalid or expired token"
    );
  });
});
