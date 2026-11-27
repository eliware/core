import { expect, test } from "@jest/globals";
import isValidServerOptions from "../../../../../src/preflight/text/haproxy/server/options.mjs";

test("accepts flags and known value options", () => {
  expect(isValidServerOptions(["check", "send-proxy-v2", "alpn", "h2", "verify", "required"])).toBe(
    true,
  );
  expect(isValidServerOptions([])).toBe(true);
});

test.each([
  ["unsupported", "value"],
  ["inter", ""],
  ["fall", "many"],
  ["inter", "soon"],
  ["port", "0"],
  ["agent-port", "65536"],
  ["port", "1.5"],
  ["verify", "bad"],
])("rejects unsupported or malformed server options %s", (option, argument) => {
  expect(isValidServerOptions(argument === undefined ? [option] : [option, argument])).toBe(false);
});

test("accepts counts, durations, ports, and supported verify values", () => {
  expect(
    isValidServerOptions(["fall", "3", "inter", "2s", "port", "65535", "verify", "none"]),
  ).toBe(true);
});
