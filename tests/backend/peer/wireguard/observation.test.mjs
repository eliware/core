import { expect, test } from "@jest/globals";
import validateWireGuardObservation from "../../../../src/backend/peer/wireguard/observation.mjs";

const observation = {
  address: "192.0.2.10",
  port: 51820,
  peerIdentity: "peer-key",
  group: "gateway",
  role: "MASTER",
  observedAt: "2026-01-01T00:00:10Z",
  handshakeAt: "2026-01-01T00:00:09Z",
};
const policy = {
  peerPublicKey: "peer-key",
  group: "gateway",
  allowedAddresses: ["192.0.2.10"],
  localRole: "BACKUP",
  now: Date.parse("2026-01-01T00:00:11Z"),
  maxAgeMs: 10_000,
};

test("accepts a fresh observation and drops unrelated fields", () => {
  expect(validateWireGuardObservation({ ...observation, secret: "discard" }, policy)).toEqual(
    observation,
  );
});

test("accepts a fresh valid address in dynamic mode", () => {
  const { allowedAddresses: _allowedAddresses, ...dynamicPolicy } = policy;
  const dynamicObservation = { ...observation, address: "203.0.113.55", port: 54321 };
  expect(validateWireGuardObservation(dynamicObservation, dynamicPolicy)).toEqual(
    dynamicObservation,
  );
});

test.each(
  [
    null,
    [],
    { ...observation, peerIdentity: "other" },
    { ...observation, group: "other" },
    { ...observation, role: "BACKUP" },
    { ...observation, address: "example.org" },
    { ...observation, address: "192.0.2.11" },
    { ...observation, port: "51820" },
    { ...observation, port: 0 },
    { ...observation, port: 65536 },
    { ...observation, observedAt: "invalid" },
    { ...observation, handshakeAt: "invalid" },
    { ...observation, handshakeAt: "2026-01-01T00:00:12Z" },
  ].map((value, index) => [index, value]),
)("rejects invalid observation %i", (_index, value) => {
  expect(validateWireGuardObservation(value, policy)).toBeNull();
});

test.each(
  [
    { peerPublicKey: "" },
    { group: "" },
    { localRole: "MASTER" },
    { allowedAddresses: null },
    { now: NaN },
    { maxAgeMs: NaN },
    { maxAgeMs: 0 },
    { lastObservedAt: "invalid" },
    { lastObservedAt: observation.observedAt },
    { now: Date.parse("2026-01-01T00:00:09Z") },
    { now: Date.parse("2026-01-01T00:00:30Z") },
    { maxAgeMs: 1500 },
  ].map((value, index) => [index, value]),
)("rejects invalid policy or stale data %i", (_index, patch) => {
  expect(validateWireGuardObservation(observation, { ...policy, ...patch })).toBeNull();
});
