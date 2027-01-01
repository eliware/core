import { test, expect } from "@jest/globals";
import text from "../../src/cli/status-text.mjs";
import snapshot from "../../src/cli/snapshot.mjs";
import fixture from "../../test-fixtures/dashboard.mjs";
test("prints dashboard sections and removes terminal controls", () => {
  const data = { ...fixture(), drift: { value: null, name: "bad\u001b" } };
  data.metrics.components[0].values.rows = [{ count: 5 }];
  const output = text(snapshot(data)).join("\n");
  expect(output).not.toContain("\u001b");
  for (const label of [
    "core1",
    "Peer unavailable",
    "Deployment",
    "Router pair",
    "sessions",
    "Drift",
  ])
    expect(output).toContain(label);
  expect(text(snapshot(data, "haproxy")).join("\n")).not.toContain("Deployment");
  expect(
    text(snapshot({ ...data, health: null, drift: null, routers: null })).join("\n"),
  ).toContain("unavailable");
});

test("includes local transition evidence in router output", () => {
  const data = fixture();
  data.routers.routers[0].status.availability = { recent: [{ transitionId: "event-1" }] };
  expect(text(snapshot(data)).join("\n")).toContain("event-1");
});
