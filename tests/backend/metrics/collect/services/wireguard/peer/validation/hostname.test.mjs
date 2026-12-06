import { expect, test } from "@jest/globals";
import isValidWireGuardPeerHostname from "../../../../../../../../src/backend/metrics/collect/services/wireguard/peer/validation/hostname.mjs";

test.each([
  ["vpn.example.org", true],
  ["vpn-2.example.org.", true],
  ["a".repeat(63) + ".example", true],
  ["a".repeat(64) + ".example", false],
  [`${"a".repeat(63)}.${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(61)}`, true],
  [`${"a".repeat(63)}.${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(62)}`, false],
  ["", false],
  ["999.999.999.999", false],
  ["999.999.999.999.1", false],
  ["bad_host.example", false],
  ["-bad.example", false],
])("validates peer hostname %s", (hostname, valid) => {
  expect(isValidWireGuardPeerHostname(hostname)).toBe(valid);
});
