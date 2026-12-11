import {
  describe,
  expect,
  it,
  jest,
  beforeEach
} from "@jest/globals";

const findUniqueMock = jest.fn();
const verifyAccessTokenMock = jest.fn();

jest.unstable_mockModule("../../src/config/database.js", () => ({
  default: {
    user: {
      findUnique: findUniqueMock
    }
  }
}));

jest.unstable_mockModule("../../src/utils/token.util.js", () => ({
  verifyAccessToken: verifyAccessTokenMock
}));

const express = (await import("express")).default;
const authenticate = (
  await import("../../src/middlewares/auth.middleware.js")
).default;
const authorizeAdmin = (
  await import("../../src/middlewares/authorize.middleware.js")
).default;
const request = (await import("supertest")).default;

const app = express();

app.get("/protected", authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
});

app.get("/admin", authenticate, authorizeAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin access granted"
  });
});

describe("Protected Routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should reject access without a token", async () => {
    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
  });

  it("should allow an authenticated user", async () => {
    verifyAccessTokenMock.mockReturnValue({
      id: "user-123",
      role: "USER"
    });

    findUniqueMock.mockResolvedValue({
      id: "user-123",
      name: "Gourab Kundu",
      email: "gourab@example.com",
      role: "USER"
    });

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body.user.role).toBe("USER");
  });

  it("should reject a normal user from an admin route", async () => {
    verifyAccessTokenMock.mockReturnValue({
      id: "user-123",
      role: "USER"
    });

    findUniqueMock.mockResolvedValue({
      id: "user-123",
      name: "Gourab Kundu",
      email: "gourab@example.com",
      role: "USER"
    });

    const response = await request(app)
      .get("/admin")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(403);
  });

  it("should allow an admin to access an admin route", async () => {
    verifyAccessTokenMock.mockReturnValue({
      id: "admin-123",
      role: "ADMIN"
    });

    findUniqueMock.mockResolvedValue({
      id: "admin-123",
      name: "Admin User",
      email: "admin@example.com",
      role: "ADMIN"
    });

    const response = await request(app)
      .get("/admin")
      .set("Authorization", "Bearer valid-token");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Admin access granted");
  });
});
