import { expect, test } from "@jest/globals";
import parseWireguardPolicy from "../../../../src/backend/peer/wireguard/policy.mjs";
const key = "A".repeat(43) + "=";
const policy = {
  interface: "wg0",
  group: "gateway",
  peerPublicKey: key,
  virtualAddress: "192.0.2.10",
  allowedAddresses: ["192.0.2.20"],
  maxAgeMs: 30000,
};
test("requires an explicit valid endpoint policy", () => {
  expect(parseWireguardPolicy()).toBeNull();
  expect(parseWireguardPolicy(JSON.stringify(policy))).toEqual(policy);
  for (const patch of [
    { interface: "../wg" },
    { interface: null },
    { interface: "--help" },
    { group: "" },
    { group: null },
    { peerPublicKey: "bad" },
    { peerPublicKey: null },
    { virtualAddress: "example.org" },
    { virtualAddress: null },
    { allowedAddresses: [] },
    { allowedAddresses: ["example.org"] },
    { maxAgeMs: 1 },
  ])
    expect(() => parseWireguardPolicy(JSON.stringify({ ...policy, ...patch }))).toThrow();
});

test("accepts dynamic endpoint policies without an address list", () => {
  const dynamic = { ...policy, endpointMode: "dynamic" };
  delete dynamic.allowedAddresses;
  expect(parseWireguardPolicy(JSON.stringify(dynamic))).toEqual({
    interface: policy.interface,
    group: policy.group,
    peerPublicKey: policy.peerPublicKey,
    virtualAddress: policy.virtualAddress,
    endpointMode: "dynamic",
    maxAgeMs: policy.maxAgeMs,
  });
  expect(() =>
    parseWireguardPolicy(JSON.stringify({ ...dynamic, allowedAddresses: policy.allowedAddresses })),
  ).toThrow();
  expect(() =>
    parseWireguardPolicy(JSON.stringify({ ...policy, endpointMode: "other" })),
  ).toThrow();
});
