import { describe, expect, it, jest } from "@jest/globals";
import validate from "../../src/middlewares/validate.middleware.js";
import { loginSchema } from "../../src/validators/auth.validation.js";

describe("Validation Middleware", () => {
  it("should allow valid request data", () => {
    const req = {
      body: {
        email: "gourab@example.com",
        password: "StrongPass123"
      }
    };

    const next = jest.fn();

    validate(loginSchema)(req, {}, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.body.email).toBe("gourab@example.com");
  });

  it("should forward validation errors", () => {
    const req = {
      body: {
        email: "invalid-email",
        password: ""
      }
    };

    const next = jest.fn();

    validate(loginSchema)(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(400);
  });
});
