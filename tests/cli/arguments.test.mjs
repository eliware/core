import { expect, test } from "@jest/globals";
import parseArguments from "../../src/cli/arguments.mjs";

test.each([
  [["status", "dns"], { type: "status", componentId: "dns", repositoryPath: undefined }],
  [["compare"], { type: "unknown", argument: "compare" }],
  [["preflight", "extra"], { type: "unknown", argument: "preflight" }],
  [["--unknown"], { type: "unknown", argument: "--unknown" }],
  [["--version", "extra"], { type: "unknown", argument: "--version" }],
])("classifies arguments %j", (args, expected) => {
  expect(parseArguments(args)).toEqual(expected);
});
