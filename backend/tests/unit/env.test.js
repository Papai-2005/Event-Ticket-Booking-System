import {
  describe,
  expect,
  it,
  jest,
  beforeEach,
  afterEach,
} from "@jest/globals";

jest.unstable_mockModule("dotenv/config", () => ({}));

const ENV_KEYS = [
  "NODE_ENV",
  "PORT",
  "DATABASE_URL",
  "CLIENT_URL",
  "JWT_SECRET",
];

const originalEnv = {};

describe("Environment Configuration", () => {
  beforeEach(() => {
    for (const key of ENV_KEYS) {
      originalEnv[key] = process.env[key];
    }

    jest.resetModules();
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (originalEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[key];
      }
    }

    jest.restoreAllMocks();
  });

  const setValidEnvironment = () => {
    process.env.NODE_ENV = "test";
    process.env.PORT = "5000";
    process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/testdb";
    process.env.CLIENT_URL = "http://localhost:3000";
    process.env.JWT_SECRET = "this-is-a-valid-secret-with-more-than-32-characters";
  };

  it("should load valid environment configuration", async () => {
    setValidEnvironment();

    const { default: env } = await import("../../src/config/env.js");

    expect(env.NODE_ENV).toBe("test");
    expect(env.PORT).toBe(5000);
    expect(env.DATABASE_URL).toBe(
      "postgresql://user:pass@localhost:5432/testdb",
    );
    expect(env.CLIENT_URL).toBe("http://localhost:3000");
    expect(env.JWT_SECRET).toBe(
      "this-is-a-valid-secret-with-more-than-32-characters",
    );
  });

  it("should use default NODE_ENV and PORT when they are missing", async () => {
    setValidEnvironment();

    delete process.env.NODE_ENV;
    delete process.env.PORT;

    const { default: env } = await import("../../src/config/env.js");

    expect(env.NODE_ENV).toBe("development");
    expect(env.PORT).toBe(5000);
  });

  it("should exit when environment configuration is invalid", async () => {
    setValidEnvironment();

    delete process.env.DATABASE_URL;

    const consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    const processExitSpy = jest
      .spyOn(process, "exit")
      .mockImplementation(() => {
        throw new Error("process.exit called");
      });

    await expect(
      import("../../src/config/env.js"),
    ).rejects.toThrow("process.exit called");

    expect(consoleErrorSpy).toHaveBeenCalled();
    expect(processExitSpy).toHaveBeenCalledWith(1);
  });
});
