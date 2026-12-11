import {
  describe,
  expect,
  it,
  jest,
  beforeEach,
} from "@jest/globals";

const prismaMock = {
  user: {
    findUnique: jest.fn(),
  },
};

const verifyAccessTokenMock = jest.fn();

jest.unstable_mockModule("../../src/config/database.js", () => ({
  default: prismaMock,
}));

jest.unstable_mockModule("../../src/utils/token.util.js", () => ({
  verifyAccessToken: verifyAccessTokenMock,
}));

const {
  default: authenticate,
  authorizeAdmin,
} = await import("../../src/middlewares/auth.middleware.js");

describe("Authentication Middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      headers: {},
    };

    res = {};
    next = jest.fn();
  });

  describe("authenticate", () => {
    it("should reject requests without an authorization header", async () => {
      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 401,
          message: "Authentication required",
        }),
      );

      expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
    });

    it("should reject authorization headers without Bearer prefix", async () => {
      req.headers.authorization = "Basic some-token";

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 401,
          message: "Authentication required",
        }),
      );
    });

    it("should reject an empty Bearer token", async () => {
      req.headers.authorization = "Bearer ";

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 401,
          message: "Authentication required",
        }),
      );

      expect(verifyAccessTokenMock).not.toHaveBeenCalled();
    });

    it("should forward invalid token errors", async () => {
      const tokenError = new Error("Invalid token");

      req.headers.authorization = "Bearer invalid-token";
      verifyAccessTokenMock.mockImplementation(() => {
        throw tokenError;
      });

      await authenticate(req, res, next);

      expect(verifyAccessTokenMock).toHaveBeenCalledWith("invalid-token");
      expect(next).toHaveBeenCalledWith(tokenError);
    });

    it("should reject requests when the user no longer exists", async () => {
      req.headers.authorization = "Bearer valid-token";

      verifyAccessTokenMock.mockReturnValue({
        id: "user-123",
      });

      prismaMock.user.findUnique.mockResolvedValue(null);

      await authenticate(req, res, next);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: {
          id: "user-123",
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      });

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 401,
          message: "User no longer exists",
        }),
      );
    });

    it("should authenticate an existing user successfully", async () => {
      const user = {
        id: "user-123",
        name: "Test User",
        email: "test@example.com",
        role: "USER",
      };

      req.headers.authorization = "Bearer valid-token";

      verifyAccessTokenMock.mockReturnValue({
        id: "user-123",
      });

      prismaMock.user.findUnique.mockResolvedValue(user);

      await authenticate(req, res, next);

      expect(req.user).toEqual(user);
      expect(next).toHaveBeenCalledWith();
    });

    it("should forward database errors to the error handler", async () => {
      const databaseError = new Error("Database unavailable");

      req.headers.authorization = "Bearer valid-token";

      verifyAccessTokenMock.mockReturnValue({
        id: "user-123",
      });

      prismaMock.user.findUnique.mockRejectedValue(databaseError);

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(databaseError);
    });
  });

  describe("authorizeAdmin", () => {
    it("should reject requests without an authenticated user", () => {
      authorizeAdmin(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 401,
          message: "Authentication required",
        }),
      );
    });

    it("should reject regular users", () => {
      req.user = {
        id: "user-123",
        role: "USER",
      };

      authorizeAdmin(req, res, next);

      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 403,
          message: "Admin access required",
        }),
      );
    });

    it("should allow authenticated admins", () => {
      req.user = {
        id: "admin-123",
        role: "ADMIN",
      };

      authorizeAdmin(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });
  });
});

