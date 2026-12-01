import { expect, test } from "@jest/globals";
import parseWireGuardPeerEndpoint from "../../../../../../../../src/backend/metrics/collect/services/wireguard/peer/endpoint/parser.mjs";

test.each([
  ["192.0.2.1:51820", { host: "192.0.2.1", bracketed: false, port: "51820" }],
  ["[2001:db8::1]:51820", { host: "2001:db8::1", bracketed: true, port: "51820" }],
])("parses endpoint syntax %s", (value, expected) => {
  expect(parseWireGuardPeerEndpoint(value)).toEqual(expected);
});

test("rejects malformed endpoint syntax", () => {
  expect(parseWireGuardPeerEndpoint("bad endpoint")).toBeNull();
});
