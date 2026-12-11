export default {
  testEnvironment: "node",

  testMatch: [
    "**/tests/**/*.test.js"
  ],

  collectCoverageFrom: [
    "src/**/*.js",
    "!src/server.js",
    "!src/config/database.js"
  ],

  coverageDirectory: "coverage",

  coverageReporters: [
    "text",
    "lcov",
    "html"
  ],

  clearMocks: true,
  restoreMocks: true,
  verbose: true
};
