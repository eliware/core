import { expect, jest, test } from "@jest/globals";
import dispatchCliCommand from "../../src/cli/dispatch.mjs";

test("renders help and returns success", async () => {
  const write = jest.fn();
  await expect(dispatchCliCommand(["--help"], { version: "9.0.0", write })).resolves.toBe(0);
  expect(write).toHaveBeenCalledWith("Usage: core-cli [--help|--version]");
});

test("renders the supplied version and returns success", async () => {
  const write = jest.fn();
  await expect(dispatchCliCommand(["--version"], { version: "9.0.0", write })).resolves.toBe(0);
  expect(write).toHaveBeenCalledWith("9.0.0");
});
