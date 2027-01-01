import { expect, test } from "@jest/globals";
import approved from "../../src/manifest/approved.mjs";
test("checks approved behavior", () => {
  expect(approved("etc/../root")).toBe(false);
});
