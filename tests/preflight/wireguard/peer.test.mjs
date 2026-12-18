import { expect, jest, test } from "@jest/globals";
import validatePeer from "../../../src/preflight/wireguard/peer.mjs";

test("checks peer keys, allowed addresses, and keepalive bounds", () => {
  const fail = jest.fn();
  validatePeer(
    new Map([
      ["PublicKey", `${"A".repeat(43)}=`],
      ["AllowedIPs", "192.0.2.0/24"],
      ["PersistentKeepalive", "0"],
    ]),
    fail,
  );
  expect(fail).not.toHaveBeenCalled();
  validatePeer(
    new Map([
      ["PublicKey", "bad"],
      ["PersistentKeepalive", "65536"],
    ]),
    fail,
  );
  expect(fail.mock.calls).toEqual([
    ["each Peer needs a valid PublicKey"],
    ["each Peer needs AllowedIPs"],
    ["PersistentKeepalive must be between 0 and 65535"],
  ]);
});
