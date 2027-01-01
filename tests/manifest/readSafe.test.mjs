import { expect, test } from "@jest/globals";
import readSafe from "../../src/manifest/readSafe.mjs";
test("checks readSafe behavior", () => {
  expect(() => readSafe({ realpathSync: () => "/other" }, "/file", ["/file"])).toThrow("Unsafe");
});
