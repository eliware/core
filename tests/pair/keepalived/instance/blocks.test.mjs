import { expect, test } from "@jest/globals";
import findInstanceBlockEnd from "../../../../src/pair/keepalived/instance/blocks.mjs";
import parseInstanceBlocks from "../../../../src/pair/keepalived/instance/parser.mjs";

test("finds the end of a balanced block with nested braces", () => {
  const source = " state MASTER { nested true } } trailing";
  const end = findInstanceBlockEnd(source, 0);
  expect(source.slice(end - 1, end)).toBe("}");
  expect(source.slice(end)).toBe(" trailing");
});

test("rejects an incomplete block", () => {
  expect(findInstanceBlockEnd(" state MASTER", 0)).toBeNull();
  expect(parseInstanceBlocks("vrrp_instance VI { state MASTER")).toBeNull();
});
