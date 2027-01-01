import { expect, test } from "@jest/globals";
import optional from "../../src/manifest/optional.mjs";
test("checks optional behavior", () => {
  expect(optional(() => 42)).toBe(42);
});
