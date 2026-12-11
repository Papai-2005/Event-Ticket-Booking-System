import { describe, expect, it, jest } from "@jest/globals";
import authorizeAdmin from "../../src/middlewares/authorize.middleware.js";

describe("Admin Authorization Middleware", () => {
  it("should allow an admin user", () => {
    const req = {
      user: {
        id: "admin-123",
        role: "ADMIN"
      }
    };

    const next = jest.fn();

    authorizeAdmin(req, {}, next);

    expect(next).toHaveBeenCalledWith();
  });

  it("should reject a normal user", () => {
    const req = {
      user: {
        id: "user-123",
        role: "USER"
      }
    };

    const next = jest.fn();

    authorizeAdmin(req, {}, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 403
      })
    );
  });

  it("should reject an unauthenticated request", () => {
    const next = jest.fn();

    authorizeAdmin({}, {}, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 401
      })
    );
  });
});
