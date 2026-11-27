import { expect, test } from "@jest/globals";
import parseOperationArguments from "../../src/cli/operation-arguments.mjs";

test.each([
  { args: [], expected: { componentId: undefined, repositoryPath: undefined } },
  { args: ["dns"], expected: { componentId: "dns", repositoryPath: undefined } },
  {
    args: ["--repo", "../router"],
    expected: { componentId: undefined, repositoryPath: "../router" },
  },
  {
    args: ["dns", "--repo", "../router"],
    expected: { componentId: "dns", repositoryPath: "../router" },
  },
  {
    args: ["--repo", "../router", "dns"],
    expected: { componentId: "dns", repositoryPath: "../router" },
  },
])("parses operation arguments $args", ({ args, expected }) => {
  expect(parseOperationArguments(args)).toEqual(expected);
});

test.each([
  { args: ["dns", "kea"] },
  { args: ["--repo"] },
  { args: ["--repo", "--other"] },
  { args: ["--repo", "/first", "--repo", "/second"] },
  { args: ["--unknown"] },
])("rejects invalid operation arguments $args", ({ args }) => {
  expect(parseOperationArguments(args)).toEqual({ error: true });
});
