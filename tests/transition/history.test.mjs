import { expect, test } from "@jest/globals";
import save from "../../src/transition/history.mjs";
import fixture from "../../test-fixtures/credentials.mjs";

test("keeps twenty local events and isolates history failures", () => {
  const { fs, records } = fixture();
  for (let i = 0; i < 21; i++) expect(save(fs, "edge", { transitionId: String(i) })).toBe(true);
  const entries = JSON.parse(records.get("/etc/eliware/core/events-edge.json"));
  expect(entries).toHaveLength(20);
  expect(entries[0].transitionId).toBe("1");
  expect(save({}, "edge", {})).toBe(false);
});
