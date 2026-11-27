import { expect, test } from "@jest/globals";
import parseCommandArguments from "../../src/cli/command-arguments.mjs";

test.each([
  [[], { type: "help" }],
  [["--help"], { type: "help" }],
  [["--version"], { type: "version" }],
  [["preflight"], { type: "preflight" }],
  [["catalog"], { type: "catalog" }],
  [["compare", "../core2"], { type: "compare", partnerRepo: "../core2" }],
])("parses command arguments %j", (args, expected) => {
  expect(parseCommandArguments(args)).toEqual(expected);
});

test.each([["status", "dns"], ["unknown"], ["compare"], ["preflight", "extra"]])(
  "defers non-global arguments %j",
  (...args) => {
    expect(parseCommandArguments(args)).toBeNull();
  },
);
