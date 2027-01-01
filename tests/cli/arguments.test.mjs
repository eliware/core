import { expect, test } from "@jest/globals";
import parseArguments from "../../src/cli/arguments.mjs";

test.each([
  [[], { type: "help" }],
  [["--help"], { type: "help" }],
  [["--version"], { type: "version" }],
  [["preflight"], { type: "preflight" }],
  [["catalog"], { type: "catalog" }],
  [["compare", "../core2"], { type: "compare", partnerRepo: "../core2" }],
])("parses complete command arguments %j", (args, expected) => {
  expect(parseArguments(args)).toEqual(expected);
});

test.each([
  [["status", "dns"], { type: "status", componentId: "dns", repositoryPath: undefined }],
  [["status", "--unknown"], { type: "invalid", command: "status" }],
  [["compare"], { type: "unknown", argument: "compare" }],
  [["compare", ""], { type: "unknown", argument: "compare" }],
  [["preflight", "extra"], { type: "unknown", argument: "preflight" }],
  [["--unknown"], { type: "unknown", argument: "--unknown" }],
  [["--version", "extra"], { type: "unknown", argument: "--version" }],
])("classifies arguments %j", (args, expected) => {
  expect(parseArguments(args)).toEqual(expected);
});
test("keeps remote options separate from local reload", () => {
  expect(parseArguments(["status", "haproxy", "--repo", "../core1", "--json"])).toEqual({
    type: "status",
    componentId: "haproxy",
    repositoryPath: "../core1",
    json: true,
  });
  expect(parseArguments(["reload", "--json"])).toEqual({ type: "invalid", command: "reload" });
});
