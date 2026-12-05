import { expect, test } from "@jest/globals";
import isValidWireGuardPeerEndpoint from "../../../../../../../../src/backend/metrics/collect/services/wireguard/peer/validation/endpoint.mjs";

test.each([
  ["(none)", true],
  ["192.0.2.1:51820", true],
  ["vpn.example.org:51820", true],
  ["vpn-2.example.org.:51820", true],
  ["[2001:db8::1]:51820", true],
  ["bad endpoint", false],
  ["bad_host.example:51820", false],
  ["-bad.example:51820", false],
  ["999.999.999.999:51820", false],
  ["999.999.999.999.1:51820", false],
  ["[not-ipv6]:51820", false],
])("validates peer endpoint %s", (endpoint, valid) => {
  expect(isValidWireGuardPeerEndpoint(endpoint)).toBe(valid);
});
