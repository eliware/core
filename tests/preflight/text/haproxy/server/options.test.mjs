import { expect, test } from "@jest/globals";
import isValidServerOptions from "../../../../../src/preflight/text/haproxy/server/options.mjs";

test("accepts flags and known value options", () => {
  expect(
    isValidServerOptions(["check", "send-proxy-v2", "alpn", "h2", "check-sni", "api.test"]),
  ).toBe(true);
  expect(isValidServerOptions([])).toBe(true);
});

test.each([["unsupported", "value"]])(
  "rejects unsupported or malformed server options %s",
  (option, argument) => {
    expect(isValidServerOptions(argument === undefined ? [option] : [option, argument])).toBe(
      false,
    );
  },
);

test("rejects a missing value for a supported option", () => {
  expect(isValidServerOptions(["alpn"])).toBe(false);
});

test("rejects a value that fails a delegated option policy", () => {
  expect(isValidServerOptions(["verify", "bad"])).toBe(false);
});
