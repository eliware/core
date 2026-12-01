import { expect, jest, test } from "@jest/globals";
import dispatchCliCommand from "../../src/cli/dispatch.mjs";

test.each([
  [["--help"], "Usage: core-cli [--help|--version]"],
  [["--version"], "9.0.0"],
])("renders informational command %s and returns success", async (args, expected) => {
  const write = jest.fn();
  await expect(dispatchCliCommand(args, { version: "9.0.0", write })).resolves.toBe(0);
  expect(write).toHaveBeenCalledWith(expected);
});
