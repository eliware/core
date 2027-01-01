import { expect, test } from "@jest/globals";
import events from "../../../src/backend/availability/events.mjs";
const transitionId = "a".repeat(36);
const entry = {
  transitionId,
  cause: "master",
  startedAt: 120,
  stamp: 110,
  finishedAt: 130,
  outcome: 0,
  steps: [
    { operation: "state", result: "active", timestamp: 125 },
    { operation: "unknown", result: "secret" },
  ],
};
test("correlates independent observations without inferring connectivity from a hook", () => {
  const probe = {
    transitionId,
    group: "edge",
    lossAt: 100,
    electedAt: 110,
    handshakeAt: 150,
    routedAt: 125,
    leaseAt: 145,
    restoredAt: 170,
  };
  const [result] = events("edge", [entry, { ...entry, cause: "private" }], [probe], 200);
  expect(result).toMatchObject({
    durationMs: 10,
    totalMs: 70,
    electionMs: 10,
    routingMs: 25,
    handshakeMs: 50,
    dhcpMs: 45,
    steps: [{ operation: "state", result: "active", offsetMs: 5 }],
  });
  expect(events("other", [{ ...entry, outcome: 1 }], [probe], 200)[0]).toMatchObject({
    connectivity: "unknown",
    result: "failed",
    totalMs: null,
  });
  expect(events("edge", null, [], 200)).toEqual([]);
  expect(events("edge", [entry], [{ ...probe, lossAt: null }], 200)[0].totalMs).toBeNull();
});

test("rejects observations that predate the local notification", () => {
  const probe = { transitionId, group: "edge", lossAt: 100, restoredAt: 105 };
  expect(events("edge", [entry], [null, probe], 200)[0].totalMs).toBeNull();
});

test("omits transitions with reversed timestamps", () => {
  expect(events("edge", [{ ...entry, finishedAt: 10 }], [], 200)).toEqual([]);
});
