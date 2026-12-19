import { expect, test } from "@jest/globals";
import getWireguardRole from "../../../../src/backend/peer/wireguard/role.mjs";
const now = Date.parse("2026-01-01T00:00:11Z");
const key = "A".repeat(43) + "=";
const policy = {
  interface: "wg0",
  group: "gateway",
  peerPublicKey: key,
  virtualAddress: "192.0.2.10",
  allowedAddresses: ["192.0.2.20"],
  maxAgeMs: 30000,
};
const checkedAt = "2026-01-01T00:00:10Z";
const observation = {
  address: "192.0.2.20",
  port: 51820,
  peerIdentity: key,
  group: "gateway",
  role: "MASTER",
  observedAt: checkedAt,
  handshakeAt: "2026-01-01T00:00:09Z",
};
const snapshot = (role) => ({
  metrics: {
    components: [
      {
        type: "vrrp",
        status: "healthy",
        checkedAt,
        values: { instances: [{ name: "gateway", state: role }] },
      },
      {
        type: "wireguard-peers",
        status: "healthy",
        checkedAt,
        values: {
          peers: [
            {
              interface: "wg0",
              publicKey: key,
              endpoint: "192.0.2.20:51820",
              lastHandshakeAt: observation.handshakeAt,
            },
          ],
        },
      },
    ],
  },
});

test("requires a unique fresh role", () => {
  expect(getWireguardRole(null, policy)).toBeNull();
  expect(
    getWireguardRole(
      { metrics: { components: [{ type: "vrrp", status: "healthy", checkedAt }] } },
      policy,
      now,
    ),
  ).toBeNull();
  expect(getWireguardRole(snapshot("BACKUP"), policy, now)).toBe("BACKUP");
  expect(getWireguardRole(snapshot("MASTER"), policy, now + 60000)).toBeNull();
  const duplicate = snapshot("MASTER");
  duplicate.metrics.components.push(duplicate.metrics.components[0]);
  expect(getWireguardRole(duplicate, policy, now)).toBeNull();
});
