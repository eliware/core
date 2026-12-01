import { expect, jest, test } from "@jest/globals";
import presentCliResult from "../../src/cli/result.mjs";

test.each([
  [{ ok: true, lines: ["Complete"] }, 0],
  [{ ok: false, lines: ["Failed"] }, 1],
  [{ ok: false, usageError: true, lines: ["Usage error"] }, 2],
])("writes result lines and maps %j to exit code %i", (result, code) => {
  const output = { lines: jest.fn() };
  expect(presentCliResult(output, result)).toBe(code);
  expect(output.lines).toHaveBeenCalledWith(result.lines);
});
