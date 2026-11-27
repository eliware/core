import { expect, test } from "@jest/globals";
import checkPackageMetadata from "../../../src/preflight/package/metadata-check.mjs";

test("coordinates package metadata validation", () => {
  expect(checkPackageMetadata(undefined, [], ".", () => "")).toEqual([
    "FAIL package.json or package-lock.json is missing.",
  ]);
});
