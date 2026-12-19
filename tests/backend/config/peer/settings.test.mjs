import { expect, test } from "@jest/globals";
import parsePeerRuntimeSettings from "../../../../src/backend/config/peer/settings.mjs";

test("uses the default router name and polling interval", () => {
  expect(parsePeerRuntimeSettings({})).toEqual({
    routerName: "Core router",
    peerPollIntervalMs: 45_000,
  });
});

test("accepts configured router names and polling intervals", () => {
  expect(parsePeerRuntimeSettings({ routerName: "Router B", peerPollIntervalMs: "15000" })).toEqual(
    {
      routerName: "Router B",
      peerPollIntervalMs: 15_000,
    },
  );
});

test("accepts an explicit WireGuard policy", () => {
  const policy = {
    interface: "wg0",
    group: "gateway",
    peerPublicKey: "A".repeat(43) + "=",
    virtualAddress: "192.0.2.10",
    allowedAddresses: ["192.0.2.20"],
    maxAgeMs: 30000,
  };
  expect(
    parsePeerRuntimeSettings({ wireguardPolicy: JSON.stringify(policy) }).wireguardPolicy,
  ).toEqual(policy);
});

test.each(["1000", "300001", "1.5", "invalid"])("rejects polling interval %s", (value) => {
  expect(() => parsePeerRuntimeSettings({ peerPollIntervalMs: value })).toThrow(
    "integer from 5000 through 300000",
  );
});

test.each([
  [{ peerUrl: "https://router-b.example/api/peer/status" }, "CORE_PEER_TOKEN is required"],
  [{ peerToken: "local-secret" }, "CORE_PEER_URL is required"],
])("requires peer URLs and tokens together", (settings, message) => {
  expect(() => parsePeerRuntimeSettings(settings)).toThrow(message);
});
