import {
  describe,
  expect,
  it,
  jest,
  beforeEach
} from "@jest/globals";

const findUniqueMock = jest.fn();
const createMock = jest.fn();
const hashPasswordMock = jest.fn();
const comparePasswordMock = jest.fn();
const generateAccessTokenMock = jest.fn();

jest.unstable_mockModule("../../src/config/database.js", () => ({
  default: {
    user: {
      findUnique: findUniqueMock,
      create: createMock
    }
  }
}));

jest.unstable_mockModule("../../src/utils/password.util.js", () => ({
  hashPassword: hashPasswordMock,
  comparePassword: comparePasswordMock
}));

jest.unstable_mockModule("../../src/utils/token.util.js", () => ({
  generateAccessToken: generateAccessTokenMock
}));

const {
  registerUser,
  loginUser
} = await import("../../src/services/auth.service.js");

describe("Authentication Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("registerUser", () => {
    it("should register a new user successfully", async () => {
      findUniqueMock.mockResolvedValue(null);

      hashPasswordMock.mockResolvedValue("hashed-password");

      createMock.mockResolvedValue({
        id: "user-123",
        name: "Gourab Kundu",
        email: "gourab@example.com",
        role: "USER"
      });

      generateAccessTokenMock.mockReturnValue("access-token");

      const result = await registerUser({
        name: "Gourab Kundu",
        email: "gourab@example.com",
        password: "StrongPass123"
      });

      expect(findUniqueMock).toHaveBeenCalledWith({
        where: { email: "gourab@example.com" }
      });

      expect(hashPasswordMock).toHaveBeenCalledWith("StrongPass123");

      expect(createMock).toHaveBeenCalled();

      expect(result.user.email).toBe("gourab@example.com");
      expect(result.accessToken).toBe("access-token");
      expect(result.user.password).toBeUndefined();
    });

    it("should reject an already registered email", async () => {
      findUniqueMock.mockResolvedValue({
        id: "existing-user",
        email: "gourab@example.com"
      });

      await expect(
        registerUser({
          name: "Gourab Kundu",
          email: "gourab@example.com",
          password: "StrongPass123"
        })
      ).rejects.toMatchObject({
        statusCode: 409,
        message: "Email is already registered"
      });

      expect(createMock).not.toHaveBeenCalled();
    });
  });

  describe("loginUser", () => {
    it("should authenticate a valid user", async () => {
      findUniqueMock.mockResolvedValue({
        id: "user-123",
        name: "Gourab Kundu",
        email: "gourab@example.com",
        password: "hashed-password",
        role: "USER"
      });

      comparePasswordMock.mockResolvedValue(true);
      generateAccessTokenMock.mockReturnValue("access-token");

      const result = await loginUser({
        email: "gourab@example.com",
        password: "StrongPass123"
      });

      expect(comparePasswordMock).toHaveBeenCalledWith(
        "StrongPass123",
        "hashed-password"
      );

      expect(result.accessToken).toBe("access-token");
      expect(result.user.password).toBeUndefined();
    });

    it("should reject an unknown email", async () => {
      findUniqueMock.mockResolvedValue(null);

      await expect(
        loginUser({
          email: "unknown@example.com",
          password: "StrongPass123"
        })
      ).rejects.toMatchObject({
        statusCode: 401,
        message: "Invalid email or password"
      });
    });

    it("should reject an incorrect password", async () => {
      findUniqueMock.mockResolvedValue({
        id: "user-123",
        email: "gourab@example.com",
        password: "hashed-password",
        role: "USER"
      });

      comparePasswordMock.mockResolvedValue(false);

      await expect(
        loginUser({
          email: "gourab@example.com",
          password: "WrongPassword123"
        })
      ).rejects.toMatchObject({
        statusCode: 401,
        message: "Invalid email or password"
      });
    });
  });
});
