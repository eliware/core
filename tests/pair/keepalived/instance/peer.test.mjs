import { expect, test } from "@jest/globals";
import readInstancePeer from "../../../../src/pair/keepalived/instance/peer.mjs";

test("reads exactly one peer from one peer block", () => {
  expect(readInstancePeer("unicast_peer { 10.0.0.2 }")).toBe("10.0.0.2");
  expect(readInstancePeer("unicast_peer { 10.0.0.2 10.0.0.3 }")).toBeUndefined();
  expect(readInstancePeer("unicast_peer { 10.0.0.2 } unicast_peer { 10.0.0.3 }")).toBeUndefined();
});
