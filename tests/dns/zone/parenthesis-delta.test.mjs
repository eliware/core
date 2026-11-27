import { expect, test } from "@jest/globals";
import getParenthesisDelta from "../../../src/dns/zone/parenthesis-delta.mjs";

test.each([
  ["record ( value )", 0],
  ['TXT "( quoted )"', 0],
  ['TXT "escaped \\"( value" (', 1],
  ["record )", -1],
])("counts unquoted parentheses in %s", (line, expected) => {
  expect(getParenthesisDelta(line)).toBe(expected);
});
