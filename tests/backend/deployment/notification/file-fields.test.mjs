import { expect, test } from "@jest/globals";
import formatChangedFileFields from "../../../../src/backend/deployment/notification/file-fields.mjs";

test.each([
  [13, "And 1 more file."],
  [14, "And 2 more files."],
])("formats the overflow label for %s files", (count, summary) => {
  const groups = [{ label: "New", files: Array.from({ length: count }, (_, i) => `file-${i}`) }];
  expect(formatChangedFileFields(groups)[0].value).toContain(summary);
});

test("escapes Markdown in the displayed file path", () => {
  expect(formatChangedFileFields([{ label: "New", files: ["file_[1].conf"] }])).toEqual([
    { name: "New (1)", value: "file\\_[1].conf" },
  ]);
});
