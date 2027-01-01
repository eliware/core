import { test, expect } from "@jest/globals";
import site from "../../test-fixtures/transition.mjs";
import load from "../../src/transition/policy.mjs";
test("maps approved roles and accepts a previous manifest without a peer", () => {
  const { manifest, policy, save, fs } = site();
  expect(load(fs, "edge", "lab-a").bindings).toEqual([
    ["eth0", "192.0.2.9"],
    ["eth1", "198.51.100.9"],
  ]);
  manifest.version = 0;
  manifest.hostname = manifest.host;
  delete manifest.host;
  manifest.peer = policy.peer = null;
  save();
  expect(load(fs, "second", "lab-a").route).toBeUndefined();
});
test("denies invalid policies, unknown operations and conflicting targets", () => {
  for (const update of [
    (s) => (s.policy.peer = "other"),
    (s) => (s.policy.version = 2),
    (s) => (s.policy.router = "wrong"),
    (s) => (s.group.command = "other"),
    (s) => (s.group.id = "second"),
    (s) => (s.group.members = []),
    (s) => (s.group.members[0][0] = "unknown"),
    (s) => (s.group.members[0][1] = "wrong"),
    (s) => (s.group.members[0][1] = "198.51.100.10"),
    (s) => s.manifest.services.pop(),
    (s) => (s.manifest.interfaces.tunnel = "eth5"),
    (s) => (s.policy.groups[1].route = "10.2.0.0/16"),
    (s) => s.manifest.services.shift(),
    ...[
      3,
      "0.0.0.0/0",
      "10.0.0.1/24",
      "bad/24",
      "192.168.0.0/12",
      "172.16.0.0/10",
      "10.0.0.0/8/a",
    ].map((value) => (s) => (s.group.route = value)),
  ]) {
    const s = site();
    update(s);
    s.save();
    expect(() => load(s.fs, "edge", "lab-a")).toThrow();
  }
  expect(() => load(site().fs, "unknown", "lab-a")).toThrow();
  expect(() => load(site().fs, "unknown")).toThrow();
});
test.each(["192.168.2.0/24", "172.16.0.0/12"])("accepts an aligned private prefix %s", (prefix) => {
  const s = site();
  s.group.route = prefix;
  s.save();
  expect(load(s.fs, "edge", "lab-a").route).toBe(prefix);
});
