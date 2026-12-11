import { describe, expect, it } from "@jest/globals";
import {
  registerSchema,
  loginSchema
} from "../../src/validators/auth.validation.js";

describe("Authentication Validation", () => {
  describe("registerSchema", () => {
    it("should accept valid registration data", () => {
      const result = registerSchema.safeParse({
        name: "Gourab Kundu",
        email: "gourab@example.com",
        password: "StrongPass123"
      });

      expect(result.success).toBe(true);
    });

    it("should reject an invalid email", () => {
      const result = registerSchema.safeParse({
        name: "Gourab Kundu",
        email: "invalid-email",
        password: "StrongPass123"
      });

      expect(result.success).toBe(false);
    });

    it("should reject a password shorter than 8 characters", () => {
      const result = registerSchema.safeParse({
        name: "Gourab Kundu",
        email: "gourab@example.com",
        password: "short"
      });

      expect(result.success).toBe(false);
    });

    it("should reject a missing name", () => {
      const result = registerSchema.safeParse({
        email: "gourab@example.com",
        password: "StrongPass123"
      });

      expect(result.success).toBe(false);
    });
  });

  describe("loginSchema", () => {
    it("should accept valid login data", () => {
      const result = loginSchema.safeParse({
        email: "gourab@example.com",
        password: "StrongPass123"
      });

      expect(result.success).toBe(true);
    });

    it("should reject missing login credentials", () => {
      const result = loginSchema.safeParse({
        email: "gourab@example.com"
      });

      expect(result.success).toBe(false);
    });
  });
});
