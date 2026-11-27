import { expect, jest, test } from "@jest/globals";
import createCliOutput from "../../src/cli/output.mjs";

test("writes values and each output line", () => {
  const write = jest.fn();
  const output = createCliOutput(write);

  output.value("one");
  output.lines(["two", "three"]);

  expect(output.write).toBe(write);
  expect(write.mock.calls).toEqual([["one"], ["two"], ["three"]]);
});
