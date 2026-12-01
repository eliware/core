import { expect, test } from "@jest/globals";
import parseCommandArguments from "../../../src/cli/command/arguments.mjs";

test("defers non-global arguments to the operation parser", () => {
  expect(parseCommandArguments(["status", "dns"])).toBeNull();
});

test("rejects a compare command without a partner path", () => {
  expect(parseCommandArguments(["compare", ""])).toBeNull();
});
