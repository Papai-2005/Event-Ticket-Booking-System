import { describe, expect, it } from "@jest/globals";
import {
  hashPassword,
  comparePassword
} from "../../src/utils/password.util.js";

describe("Password Utility", () => {
  it("should hash a password", async () => {
    const password = "StrongPass123";
    const hashedPassword = await hashPassword(password);

    expect(hashedPassword).not.toBe(password);
    expect(hashedPassword).toBeTruthy();
  });

  it("should verify a correct password", async () => {
    const password = "StrongPass123";
    const hashedPassword = await hashPassword(password);

    const result = await comparePassword(password, hashedPassword);

    expect(result).toBe(true);
  });

  it("should reject an incorrect password", async () => {
    const hashedPassword = await hashPassword("StrongPass123");

    const result = await comparePassword(
      "WrongPassword123",
      hashedPassword
    );

    expect(result).toBe(false);
  });
});
