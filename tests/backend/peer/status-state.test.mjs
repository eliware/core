import { expect, test } from "@jest/globals";
import mapPeerStatus from "../../../src/backend/peer/status-state.mjs";

const prior = {
  name: "Router B",
  lastSuccessAt: "2026-11-26T12:00:00.000Z",
};
const now = () => new Date("2026-11-26T12:01:00.000Z");

test("maps a valid peer response to a fresh status", () => {
  const snapshot = {
    name: "Router C",
    health: { status: "healthy", checkedAt: null, units: [] },
    metrics: { checkedAt: null, components: [] },
    deployment: {},
  };
  expect(
    mapPeerStatus({
      previous: prior,
      snapshot,
      checkedAt: "checked",
      successAt: "success",
      now,
    }),
  ).toMatchObject({
    name: "Router C",
    configured: true,
    reachable: true,
    checkedAt: "checked",
    lastSuccessAt: "success",
    dataAgeMs: 0,
    status: { health: snapshot.health, metrics: snapshot.metrics, deployment: snapshot.deployment },
    error: null,
  });
});

test("maps failed refreshes while retaining the previous success time", () => {
  expect(
    mapPeerStatus({
      previous: prior,
      checkedAt: "checked",
      error: new Error("network down"),
      now,
    }),
  ).toMatchObject({
    name: "Router B",
    reachable: false,
    lastSuccessAt: prior.lastSuccessAt,
    dataAgeMs: 60_000,
    status: null,
    error: "network down",
  });
});

test("uses a generic failure message when a non-error value has no prior success", () => {
  expect(
    mapPeerStatus({
      previous: { name: "Peer router", lastSuccessAt: null },
      error: "offline",
      now,
    }),
  ).toMatchObject({ reachable: false, dataAgeMs: null, error: "Peer status request failed." });
});

test.each([
  () => {
    throw new Error("clock failed");
  },
  () => new Date(Number.NaN),
])("clears peer age when the clock cannot provide a valid time", (readClock) => {
  expect(
    mapPeerStatus({
      previous: prior,
      checkedAt: null,
      error: new Error("refresh failed"),
      now: readClock,
    }),
  ).toMatchObject({ reachable: false, status: null, dataAgeMs: null });
});

test("preserves availability reports from unnamed peers", () => {
  const availability = { maintenance: "held" };
  const row = mapPeerStatus({
    snapshot: {
      health: { status: "healthy", units: [] },
      metrics: { components: [] },
      deployment: {},
      availability,
    },
  });
  expect(row.status.availability).toEqual(availability);
});
