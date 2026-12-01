import { expect, jest, test } from "@jest/globals";
import dispatchCliCommand from "../../../src/cli/command/dispatch.mjs";
import createCliOutput from "../../../src/cli/output.mjs";

test("presents a preflight result and its exit code", async () => {
  const write = jest.fn();
  await expect(
    dispatchCliCommand(
      { type: "preflight" },
      {
        output: createCliOutput(write),
        cwd: "/router",
        preflightCommand: async () => ({ ok: false, lines: ["invalid"] }),
      },
    ),
  ).resolves.toBe(1);
  expect(write).toHaveBeenCalledWith("invalid");
});
