import { expect, jest, test } from "@jest/globals";

const loadApplicationEnvironment = jest.fn();
const loadApplicationSettings = jest.fn();
jest.unstable_mockModule("../../src/backend/config/environment.mjs", () => ({
  default: loadApplicationEnvironment,
}));
jest.unstable_mockModule("../../src/backend/config/application.mjs", () => ({
  default: loadApplicationSettings,
}));
const { default: loadApplicationConfig } = await import("../../src/backend/config.mjs");

test("propagates validation errors from application settings", () => {
  loadApplicationEnvironment.mockReturnValue({ port: "8080" });
  loadApplicationSettings.mockImplementation(() => {
    throw new Error("Invalid application settings.");
  });

  expect(() => loadApplicationConfig({ environment: {} })).toThrow("Invalid application settings.");
  loadApplicationEnvironment.mockReset();
  loadApplicationSettings.mockReset();
});
