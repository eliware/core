import { expect, jest, test } from "@jest/globals";

const config = jest.fn();
jest.unstable_mockModule("dotenv", () => ({ config }));
const loadEnvironment = (await import("../../src/backend/environment-loader.mjs")).default;

test("loads environment values without dotenv output", () => {
  loadEnvironment();

  expect(config).toHaveBeenCalledWith({ quiet: true });
});
test("prefers the private environment and stops on read errors", () => {
  config.mockReturnValueOnce({}).mockReturnValueOnce({ error: new Error() });
  loadEnvironment(() => true);
  expect(config).toHaveBeenCalledWith({ quiet: true, path: "/etc/eliware/core/router.env" });
  expect(() => loadEnvironment(() => true)).toThrow("managed environment");
});
test("does not restore local credentials after migration", () => {
  expect(() =>
    loadEnvironment(
      (path) => path.endsWith(".json"),
      () => '{"environment":true}',
    ),
  ).toThrow("missing");
});
