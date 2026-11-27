import { expect, test } from "@jest/globals";
import parseWireGuardLine from "../../../../../../src/backend/metrics/collect/services/wireguard/line-parser.mjs";

test("classifies interface and peer dump lines", () => {
  const interfacePrivateKey = `${"A".repeat(43)}=`;
  const interfacePublicKey = `${"B".repeat(43)}=`;
  const peerPublicKey = `${"C".repeat(43)}=`;
  expect(
    parseWireGuardLine(`wg0\t${interfacePrivateKey}\t${interfacePublicKey}\t51820\toff`),
  ).toEqual({
    type: "interface",
    name: "wg0",
    values: [interfacePrivateKey, interfacePublicKey, "51820", "off"],
  });
  const peer = `wg0\t${peerPublicKey}\t(none)\t192.0.2.1:51820\t10.0.0.2/32\t0\t100\t200\t25`;
  expect(parseWireGuardLine(peer)).toMatchObject({
    type: "peer",
    interfaceName: "wg0",
    values: [peerPublicKey, "(none)", "192.0.2.1:51820", "10.0.0.2/32", "0", "100", "200", "25"],
  });
  expect(parseWireGuardLine(peer.replace("192.0.2.1:51820", "[2001:db8::1]:51820"))).not.toBeNull();
});

test.each(["", "wg0\ttoo\tfew", "wg0\ttoo\tmany\tfields\there\tfor\tclassification"])(
  "ignores unsupported dump line shapes: %s",
  (line) => {
    expect(parseWireGuardLine(line)).toBeNull();
  },
);

test.each([
  "wg0\tprivate-key\tpublic-key\t51820\toff",
  `wg0\t${"C".repeat(43)}=\t(none)\tbad endpoint\t10.0.0.2/32\t0\t100\t200\t25`,
  `wg0\t${"C".repeat(43)}=\t(none)\t[not-ipv6]:51820\t10.0.0.2/32\t0\t100\t200\t25`,
  `${"D".repeat(43)}=\t${"C".repeat(43)}=\t(none)\t(none)\t(none)\t0\t100\t200\t25`,
  `wg0\t${"C".repeat(43)}=\t(none)\t(none)\t10.0.0.2/99\t0\t100\t200\t25`,
  `wg0\t${"C".repeat(43)}=\t(none)\t(none)\t10.0.0.2\t0\t100\t200\t25`,
])("rejects malformed WireGuard rows with valid field counts: %s", (line) => {
  expect(parseWireGuardLine(line)).toBeNull();
});
