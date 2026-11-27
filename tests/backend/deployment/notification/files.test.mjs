import { expect, test } from "@jest/globals";
import formatFileChanges from "../../../../src/backend/deployment/notification/files.mjs";

test("assembles formatted fields for grouped changed files", () => {
  expect(formatFileChanges([{ added: ["a.conf"], modified: ["b.conf"] }])).toEqual([
    { name: "New (1)", value: "a.conf" },
    { name: "Modified (1)", value: "b.conf" },
  ]);
});
