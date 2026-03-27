/** @type {import('jest').Config} */
const config = {
  preset: "ts-jest", // tells Jest to understand TypeScript
  testEnvironment: "jsdom", // gives you localStorage in tests
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1", // makes @/ imports work
  },
};

module.exports = config;
