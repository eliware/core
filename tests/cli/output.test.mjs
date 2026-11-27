import { expect, jest, test } from "@jest/globals";
import createCliOutput from "../../src/cli/output.mjs";

test("writes help, values, result lines, and formatted errors", () => {
  const write = jest.fn();
  const output = createCliOutput(write);

  output.value("15.2.5");
  output.lines(["PASS one", "PASS two"]);
  output.error("invalid", "status");
  output.error("unknown", "--bad");
  output.help();

  expect(write.mock.calls.slice(0, 5)).toEqual([
    ["15.2.5"],
    ["PASS one"],
    ["PASS two"],
    ["Invalid arguments for status."],
    ["Unknown argument: --bad"],
  ]);
  expect(write).toHaveBeenCalledWith("Usage: core-cli [--help|--version]");
});
