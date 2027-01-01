import { expect, test } from "@jest/globals";
import site from "../../test-fixtures/transition.mjs";
import journal from "../../src/ha/journal.mjs";
test("persists the hold and limits history after restarts", () => {
  const s = site();
  for (let index = 0; index < 55; index++) journal(s.fs).save("held", { index });
  const state = journal(s.fs);
  expect(state.phase).toBe("held");
  expect(state.history).toHaveLength(50);
  expect(state.history[0].index).toBe(5);
  for (const input of [
    { version: 2 },
    { version: 1, phase: "other" },
    { version: 1, phase: "held", history: {} },
  ]) {
    s.records.set("/etc/eliware/core/ha-state.json", JSON.stringify(input));
    expect(() => journal(s.fs)).toThrow();
  }
});
