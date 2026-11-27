import { expect, test } from "@jest/globals";
import isValidWireGuardPeerEndpoint from "../../../../../../../src/backend/metrics/collect/services/wireguard/peer/endpoint.mjs";

test.each([
  ["(none)", true],
  ["192.0.2.1:51820", true],
  ["[2001:db8::1]:51820", true],
  ["bad endpoint", false],
  ["[not-ipv6]:51820", false],
  ["host:0", false],
  ["host:65536", false],
])("validates peer endpoint %s", (endpoint, valid) => {
  expect(isValidWireGuardPeerEndpoint(endpoint)).toBe(valid);
});
