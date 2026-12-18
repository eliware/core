import { expect, test } from "@jest/globals";
import comparePairContent from "../../src/pair/content.mjs";

test("reports raw variants that normalize to equivalent content", () => {
  const files = new Map([["etc/example.conf", "/eliware/core1/etc/config\n"]]);
  const partner = new Map([["etc/example.conf", "/eliware/core2/etc/config\n"]]);
  expect(
    comparePairContent(["etc/example.conf"], files, partner, {}, {}, "core1", "core2"),
  ).toEqual({
    errors: [],
    variants: ["etc/example.conf"],
  });
});

test("reports differences that remain after normalization", () => {
  const files = new Map([["etc/example.conf", "local\n"]]);
  const partner = new Map([["etc/example.conf", "partner\n"]]);
  expect(comparePairContent(["etc/example.conf"], files, partner, {}, {})).toEqual({
    errors: ["Unexpected configuration difference: etc/example.conf."],
    variants: [],
  });
});
