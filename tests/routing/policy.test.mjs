import { expect, test } from "@jest/globals";
import policy from "../../src/routing/policy.mjs";
import setup from "../../test-fixtures/routing.mjs";
function read(s) {
  s.records.set("/etc/eliware/core/routing.json", JSON.stringify(s.input));
  return policy(s.fs, () => s.group);
}
test("resolves peers and standalone policies", () => {
  const s = setup();
  expect(read(s)).toMatchObject(s.input);
  s.input.via = null;
  s.group.peer = null;
  expect(read(s).via).toBeNull();
  expect(() => policy(s.fs)).toThrow();
});
test("denies invalid probes, peer mappings, services and prefixes", () => {
  for (const edit of [
    (s) => (s.group.frr = false),
    (s) => (s.group.lan = "bad"),
    (s) => (s.input.client = "invalid"),
    (s) => (s.input.probe = "192.0.2.1"),
    (s) => (s.input.via = "192.0.2.5"),
    (s) => s.input.peers.push(s.peer),
    (s) => (s.peer.bfd = 2),
    (s) => (s.peer.address = "bad"),
    (s) => (s.peer.extra = "test"),
    (s) => (s.peer.receive = { other: "wrong" }),
    (s) => (s.peer.receive = { "10.2.0.0/16": "wrong" }),
    (s) => (s.peer.advertise = [s.route]),
    (s) => (s.peer.advertise = ["10.0.0.0/33"]),
    (s) => (s.input.peers = []),
  ]) {
    const s = setup();
    edit(s);
    expect(() => read(s)).toThrow();
  }
});
