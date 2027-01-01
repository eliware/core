import { expect, jest, test } from "@jest/globals";
import applyWireguardEndpoint from "../../../../src/backend/peer/wireguard/promote.mjs";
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

test("checks promotion ownership and preserves newer local handshakes", async () => {
  await expect(applyWireguardEndpoint({ policy: null })).resolves.toBe("disabled");
  const run = jest.fn(async (command) => {
    if (command === "ip")
      return { stdout: JSON.stringify([{ addr_info: [{ local: policy.virtualAddress }] }]) };
    return { stdout: `${key}\t0\n` };
  });
  const options = {
    policy,
    directory: "unused",
    now: () => now,
    run,
    readCache: async () => observation,
    readVrrp: async () => snapshot("MASTER").metrics.components[0].values,
  };
  await expect(applyWireguardEndpoint(options)).resolves.toBe("endpoint applied");
  expect(run).toHaveBeenLastCalledWith(
    "wg",
    ["set", "wg0", "peer", key, "endpoint", "192.0.2.20:51820"],
    { timeout: 5000 },
  );
  await expect(applyWireguardEndpoint({ ...options, policy: null })).resolves.toBe("disabled");
  await expect(applyWireguardEndpoint({ ...options, readCache: async () => null })).resolves.toBe(
    "no fresh endpoint",
  );
  await expect(
    applyWireguardEndpoint({
      ...options,
      readVrrp: async () => snapshot("BACKUP").metrics.components[0].values,
    }),
  ).resolves.toBe("not master");
  await expect(
    applyWireguardEndpoint({ ...options, run: async () => ({ stdout: "" }) }),
  ).resolves.toBe("peer unavailable");
  await expect(
    applyWireguardEndpoint({ ...options, run: async () => ({ stdout: key }) }),
  ).resolves.toBe("peer unavailable");
  await expect(
    applyWireguardEndpoint({ ...options, run: async () => ({ stdout: `${key} 9999999999` }) }),
  ).resolves.toBe("local handshake is current");
  await expect(
    applyWireguardEndpoint({
      ...options,
      run: async (command) => ({
        stdout: command === "ip" ? "[]" : `${key} 0`,
      }),
    }),
  ).resolves.toBe("virtual address not owned");
  const ipv6 = { ...policy, allowedAddresses: ["2001:db8::1"] };
  const ipv6Run = jest.fn(run);
  await expect(
    applyWireguardEndpoint({
      ...options,
      policy: ipv6,
      run: ipv6Run,
      readCache: async () => ({ ...observation, address: "2001:db8::1" }),
    }),
  ).resolves.toBe("endpoint applied");
  expect(ipv6Run).toHaveBeenLastCalledWith(
    "wg",
    ["set", "wg0", "peer", key, "endpoint", "[2001:db8::1]:51820"],
    { timeout: 5000 },
  );
});

test("promotes from local state with the web process and peer API offline", async () => {
  const run = jest.fn(async (command, args) => {
    if (command === "ip")
      return { stdout: JSON.stringify([{ addr_info: [{ local: policy.virtualAddress }] }]) };
    if (command === "wg" && args[0] === "show") return { stdout: key + " 0" };
    if (command === "wg" && args[0] === "set") return {};
    throw new Error("Unexpected command");
  });
  const options = {
    policy,
    run,
    now: () => now,
    readCache: async () => observation,
    readVrrp: async () => snapshot("MASTER").metrics.components[0].values,
  };
  await expect(applyWireguardEndpoint(options)).resolves.toBe("endpoint applied");
  expect(run.mock.calls.map(([cmd, args]) => [cmd, args[0]])).toEqual([
    ["wg", "show"],
    ["ip", "-j"],
    ["wg", "set"],
  ]);
  await expect(
    applyWireguardEndpoint({
      ...options,
      run: async () => {
        throw new Error("denied");
      },
    }),
  ).rejects.toThrow("denied");
});
