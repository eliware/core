import { expect, test } from "@jest/globals";
import normalizeFrrPeer from "../../../../src/pair/normalizers/frr/peer.mjs";

test("normalizes the peer address and remote AS", () => {
  expect(normalizeFrrPeer("neighbor 10.0.0.2 remote-as 65002", "10.0.0.2")).toBe(
    "neighbor <peer-address> remote-as <peer-as>",
  );
});

test("keeps peer addresses when no peer address is configured", () => {
  expect(normalizeFrrPeer("neighbor 10.0.0.2 remote-as 65002", "")).toBe(
    "neighbor 10.0.0.2 remote-as 65002",
  );
});
