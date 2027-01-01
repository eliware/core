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
test("does not echo invalid access arguments", async () => {
  const write = jest.fn();
  for (const args of [
    ["access", "synthetic-secret"],
    ["enroll", "synthetic-secret"],
  ])
    expect(await dispatchCliCommand(args, { write })).toBe(2);
  expect(JSON.stringify(write.mock.calls)).not.toContain("synthetic-secret");
});
test("validates route arguments without network access", async () => {
  expect(await dispatchCliCommand(["ha"], { write: jest.fn() })).toBe(2);
  expect(await dispatchCliCommand(["election"], { write: jest.fn() })).toBe(2);
  expect(await dispatchCliCommand(["routing"], { write: jest.fn() })).toBe(2);
  expect(await dispatchCliCommand(["transition"], { write: jest.fn() })).toBe(2);
  expect(await dispatchCliCommand(["dhcp"], { write: jest.fn() })).toBe(2);
  expect(await dispatchCliCommand(["route", "replace"], { write: jest.fn() })).toBe(2);
});
