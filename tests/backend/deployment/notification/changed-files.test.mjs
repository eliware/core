import { expect, test } from "@jest/globals";
import collectChangedFiles from "../../../../src/backend/deployment/notification/changed-files.mjs";

test("deduplicates valid changed paths and skips empty groups", () => {
  expect(
    collectChangedFiles([
      { added: ["a.conf", "a.conf", 3], modified: "invalid" },
      { added: ["b.conf"], removed: ["old.conf"] },
    ]),
  ).toEqual([
    { label: "New", files: ["a.conf", "b.conf"] },
    { label: "Deleted", files: ["old.conf"] },
  ]);
  expect(collectChangedFiles([{}])).toEqual([]);
});
