import { expect, jest, test } from "@jest/globals";
import runPreflightCommand from "../../../src/cli/commands/preflight.mjs";
import createCliOutput from "../../../src/cli/output.mjs";

test("runs preflight and presents its result", async () => {
  const preflightCommand = jest.fn().mockResolvedValue({ ok: true, lines: ["valid"] });
  const write = jest.fn();
  await expect(
    runPreflightCommand("/router", { preflightCommand, output: createCliOutput(write) }),
  ).resolves.toBe(0);
  expect(preflightCommand).toHaveBeenCalledWith("/router");
  expect(write).toHaveBeenCalledWith("valid");
});
