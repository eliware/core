import { expect, test } from "@jest/globals";
import validateWireguardSections from "../../../src/preflight/wireguard/validation.mjs";

test("validates interface and peer section policies", () => {
  const errors = validateWireguardSections([
    {
      type: "interface",
      settings: [
        { key: "Address", value: "172.16.0.1/30" },
        { key: "ListenPort", value: "51820" },
      ],
    },
    {
      type: "peer",
      settings: [
        { key: "PublicKey", value: `${"A".repeat(43)}=` },
        { key: "AllowedIPs", value: "172.16.0.2/32, 2001:db8::1/128" },
      ],
    },
  ]);
  expect(errors).toEqual([]);
});

test("rejects invalid keys, CIDRs, duplicate values, and unknown settings", () => {
  const errors = validateWireguardSections([
    { type: "peer", settings: [{ key: "Unknown", value: "bad" }] },
    {
      type: "interface",
      settings: [
        { key: "Address", value: "bad" },
        { key: "ListenPort", value: "0" },
        { key: "ListenPort", value: "3" },
      ],
    },
    {
      type: "peer",
      settings: [
        { key: "PublicKey", value: "bad" },
        { key: "AllowedIPs", value: "10.0.0.1/99" },
        { key: "PersistentKeepalive", value: "no" },
      ],
    },
  ]);
  expect(errors.join(" ")).toContain("exactly one Interface section must come first");
  expect(errors.join(" ")).toContain("unknown peer setting Unknown");
  expect(errors.join(" ")).toContain("duplicate ListenPort setting");
  expect(errors.join(" ")).toContain("Address contains an invalid network prefix");
  expect(errors.join(" ")).toContain("each Peer needs a valid PublicKey");
});
