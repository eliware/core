import { test, expect, jest } from "@jest/globals";
import site from "../../test-fixtures/transition.mjs";
import election from "../../src/election/check.mjs";
import policy from "../../src/transition/policy.mjs";
function setup() {
  const { fs, records } = site();
  fs.rmSync = (path) => records.delete(path);
  const machineId = "a".repeat(32),
    source = "192.0.2.1";
  const file = "/etc/eliware/core/election-edge.json";
  const approval = { machineId, source, stableSeconds: 3, authorization: "existing" };
  records.set("/etc/machine-id", machineId);
  records.set(file, JSON.stringify(approval));
  const via = "192.0.2.2",
    upstream = "192.0.2.3";
  const flags = ["UP", "LOWER_UP"];
  const links = [
    { ifname: "eth0", flags, addr_info: [{ local: source }] },
    { ifname: "eth1", flags, addr_info: [] },
    { ifname: "wg0", flags: [], linkinfo: { info_kind: "wireguard" } },
  ];
  const route = {
    dst: "default",
    gateway: "198.51.100.254",
    metric: 10,
    protocol: "static",
    flags: ["onlink"],
    dev: "eth1",
  };
  const peers = { [via]: { state: "Idle" }, [upstream]: { state: "Established" } };
  const group = policy(fs, "edge", "lab-a");
  const settings = {
    clock: 0,
    links,
    route,
    peers,
    group,
    approval,
    records,
    file,
    allowed: "private 10.1.0.0/16",
    forward: "1",
  };
  const run = jest.fn(async (file, args, opts) => {
    expect(opts.timeout).toBe(1200);
    if (file.endsWith("/ip"))
      return { stdout: JSON.stringify(args.includes("address") ? links : [route]) };
    if (file.endsWith("/sysctl")) return { stdout: settings.forward };
    if (file.endsWith("/vtysh")) return { stdout: JSON.stringify({ peers }) };
    if (file.endsWith("/wg")) return { stdout: settings.allowed };
    return { stdout: "active" };
  });
  const options = {
    io: fs,
    uid: 0,
    check: jest.fn(),
    write: jest.fn(),
    run,
    load: () => group,
    clock: () => settings.clock,
    wan: () => ({ device: "eth1", gateway: route.gateway, metric: 10, repairFrom: [] }),
    routing: () => ({ group: "edge", via, peers: [{ address: via }, { address: upstream }] }),
  };
  const call = () => election(["edge"], options);
  return Object.assign(settings, { options, call, run });
}
test("qualifies before address ownership without a tunnel handshake or peer session", async () => {
  const s = setup();
  expect(await s.call()).toBe(1);
  s.clock = 3;
  expect(await s.call()).toBe(0);
  expect(s.options.write).not.toHaveBeenCalled();
  expect(s.run.mock.calls.flat().join(" ")).not.toMatch(
    /dashboard|curl|metric|handshake|conntrack/u,
  );
  const path = "/etc/eliware/core/ha-state.json";
  s.records.set(path, JSON.stringify({ version: 1, phase: "held", history: [] }));
  expect(await s.call()).toBe(1);
  s.records.delete(path);
  s.forward = "0";
  expect(await s.call()).toBe(1);
  s.forward = "1";
  s.clock = 4;
  expect(await s.call()).toBe(1);
  s.clock = 7;
  expect(await s.call()).toBe(0);
});
test("keeps the second group independent of routing and tunnel failures", async () => {
  const s = setup();
  s.group.route = undefined;
  s.allowed = "";
  await s.call();
  s.clock = 4;
  expect(await s.call()).toBe(0);
  expect(s.run.mock.calls.flat().join(" ")).not.toMatch(/vtysh|wg0/u);
  s.group.bindings = [["eth0", "192.0.2.9"]];
  s.links[1].flags = [];
  await s.call();
  s.clock = 8;
  expect(await s.call()).toBe(0);
});
test("holds a replacement until the operator confirms isolation", async () => {
  const s = setup();
  s.records.delete(s.file);
  expect(await s.call()).toBe(1);
  s.approval.authorization = "replacement-isolated";
  s.records.set(s.file, JSON.stringify(s.approval));
  s.options.routing = () => ({
    group: "edge",
    via: "192.0.2.2",
    peers: [{ address: "192.0.2.2" }],
  });
  await s.call();
  s.clock = 4;
  expect(await s.call()).toBe(0);
  s.records.set("/run/core-transition-edge.json", '{"hold":true}');
  expect(await s.call()).toBe(1);
});
test("denies invalid identities, unavailable links and missing prerequisites", async () => {
  for (const edit of [
    (s) => (s.options.uid = 1),
    (s) =>
      (s.options.check = () => {
        throw new Error();
      }),
    (s) => (s.approval.authorization = "unknown"),
    (s) => (s.approval.stableSeconds = 0),
    (s) => (s.approval.machineId = "b".repeat(32)),
    (s) => (s.approval.other = true),
    (s) => (s.links[0].flags = ["UP"]),
    (s) => (s.links[1].flags = []),
    (s) => s.group.bindings.push(["eth0", s.approval.source]),
    (s) => (s.route.flags = []),
    (s) => s.links.pop(),
    (s) => (s.allowed = "private wrong"),
    (s) => (s.peers["192.0.2.3"].state = "Idle"),
    (s) => delete s.peers["192.0.2.3"],
  ]) {
    const s = setup();
    edit(s);
    s.records.set(s.file, JSON.stringify(s.approval));
    expect(await s.call()).toBe(1);
    expect(s.options.write).toHaveBeenCalled();
    expect(JSON.stringify(s.options.write.mock.calls)).not.toContain("private");
  }
  expect(await election(["../edge"], { write: jest.fn() })).toBe(2);
});
