import { expect, test } from "@jest/globals";
import { standalone, file } from "../../test-fixtures/manifest.mjs";
import plan from "../../src/manifest/plan.mjs";
test("keeps plans stable across input order", () => {
  const rows = [
    { kind: "service", name: "a.service", state: "current" },
    { kind: "file", name: file, state: "missing" },
  ];
  expect(plan(standalone, rows)).toEqual(plan(standalone, rows.toReversed()));
});
