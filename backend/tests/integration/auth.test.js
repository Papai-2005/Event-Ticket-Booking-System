import {
  describe,
  expect,
  it,
  jest,
  beforeEach
} from "@jest/globals";

const registerUserMock = jest.fn();
const loginUserMock = jest.fn();

jest.unstable_mockModule("../../src/services/auth.service.js", () => ({
  registerUser: registerUserMock,
  loginUser: loginUserMock
}));

const { default: app } = await import("../../src/app.js");
const request = (await import("supertest")).default;

describe("Authentication API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/auth/register", () => {
    it("should register a user successfully", async () => {
      registerUserMock.mockResolvedValue({
        user: {
          id: "user-123",
          name: "Gourab Kundu",
          email: "gourab@example.com",
          role: "USER"
        },
        accessToken: "test-token"
      });

      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Gourab Kundu",
          email: "gourab@example.com",
          password: "StrongPass123"
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBe("test-token");
    });

    it("should reject invalid registration data", async () => {
      const response = await request(app)
        .post("/api/auth/register")
        .send({
          name: "G",
          email: "invalid-email",
          password: "123"
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(registerUserMock).not.toHaveBeenCalled();
    });
  });

  describe("POST /api/auth/login", () => {
    it("should log in a user successfully", async () => {
      loginUserMock.mockResolvedValue({
        user: {
          id: "user-123",
          name: "Gourab Kundu",
          email: "gourab@example.com",
          role: "USER"
        },
        accessToken: "test-token"
      });

      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "gourab@example.com",
          password: "StrongPass123"
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBe("test-token");
    });

    it("should reject invalid login data", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          email: "invalid-email",
          password: ""
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(loginUserMock).not.toHaveBeenCalled();
    });
  });
});
