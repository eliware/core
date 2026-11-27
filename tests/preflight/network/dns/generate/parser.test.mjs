import { expect, test } from "@jest/globals";
import parseGenerateSyntax from "../../../../../src/preflight/network/dns/generate/parser.mjs";

test("parses a generate range, modifier, name, and expanded fields", () => {
  expect(
    parseGenerateSyntax(["$GENERATE", "1-5/2", "host$.test.", "1h", "IN", "A", "192.0.2.$"]),
  ).toEqual({
    start: 1,
    end: 5,
    step: 2,
    name: "host1.test.",
    type: "A",
    fields: ["192.0.2.1"],
  });
});

test("rejects malformed range and field modifiers", () => {
  expect(parseGenerateSyntax(["$GENERATE", "3-1", "host$.test.", "A", "192.0.2.$"])).toBeNull();
  expect(parseGenerateSyntax(["$GENERATE", "1-2", "bad/name$", "A", "192.0.2.$"])).toBeNull();
  expect(
    parseGenerateSyntax(["$GENERATE", "1-2", "host$.test.", "1h", "2h", "A", "192.0.2.$"]),
  ).toBeNull();
});
