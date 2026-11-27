import { expect, test } from "@jest/globals";
import validateShellBlocks from "../../../../src/preflight/text/shell/blocks.mjs";

test("accepts paired shell blocks and ignores quoted or commented keywords", () => {
  expect(validateShellBlocks("script.sh", "if true; then\nfi\necho 'if' # while\n")).toEqual([]);
  expect(
    validateShellBlocks("script.sh", "for item in a; do\ndone\ncase x in x) :;; esac\n"),
  ).toEqual([]);
});

test("reports unmatched shell block keywords", () => {
  expect(validateShellBlocks("script.sh", "if true; then\ndone\n")).toEqual([
    "FAIL script.sh: unmatched done keyword.",
  ]);
});
