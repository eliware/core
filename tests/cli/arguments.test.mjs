import { expect, test } from "@jest/globals";
import parseArguments from "../../src/cli/arguments.mjs";

test.each([
  [[], { type: "help" }],
  [["--help"], { type: "help" }],
  [["--version"], { type: "version" }],
  [["preflight"], { type: "preflight" }],
  [["catalog"], { type: "catalog" }],
  [["status"], { type: "status", componentId: undefined, repositoryPath: undefined }],
  [["status", "dns", "kea"], { type: "invalid", command: "status" }],
  [["compare", "../core2"], { type: "compare", partnerRepo: "../core2" }],
  [["compare"], { type: "unknown", argument: "compare" }],
  [["preflight", "extra"], { type: "unknown", argument: "preflight" }],
  [["--unknown"], { type: "unknown", argument: "--unknown" }],
  [["--version", "extra"], { type: "unknown", argument: "--version" }],
])("classifies arguments %j", (args, expected) => {
  expect(parseArguments(args)).toEqual(expected);
});
