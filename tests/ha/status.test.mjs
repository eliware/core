import { expect, test } from "@jest/globals";
import site from "../../test-fixtures/transition.mjs";
import load from "../../src/transition/policy.mjs";
import status from "../../src/ha/status.mjs";
test("checks each address, live election samples, required units, routes and tunnel", async () => {
  const s = site(),
    config = load(s.fs, null, "lab-a");
  config.services.push("core.service", "kea-dhcp4-wan.service");
  s.records.set("/run/vrrp.pid", "123");
  const sample = { signature: JSON.stringify([{}, null, 2]), since: 0, last: 3000 };
  s.records.set("/run/core-election-edge.123.json", JSON.stringify(sample));
  const lan = { ifname: "eth0", addr_info: [{ local: "192.0.2.9" }] };
  const wan = { ifname: "eth1", addr_info: [] };
  const units = [];
  let failure = false;
  const run = async (file, args) => {
    if (file.endsWith("ip")) return { stdout: JSON.stringify([lan, wan]) };
    units.push(args.at(-1));
    if (failure) throw new Error();
    return { stdout: "" };
  };
  const options = {
    run,
    io: s.fs,
    clock: () => 4,
    wan: async (_args, { write }) => {
      write("");
      return 0;
    },
    tunnel: () => 0,
  };
  const read = () => status(config, options);
  const first = await read();
  expect(first.groups).toEqual([
    { id: "edge", owner: "partial", ready: true },
    { id: "second", owner: "none", ready: false },
  ]);
  expect(units).not.toContain("core.service");
  expect(units).not.toContain("kea-dhcp4-wan.service");
  wan.addr_info.push({ local: "198.51.100.9" }, { local: "198.51.100.10" });
  expect((await read()).failures).toEqual([]);
  expect(units).toContain("kea-dhcp4-wan.service");
  failure = true;
  options.wan = async () => 1;
  options.tunnel = () => 1;
  options.clock = () => 20;
  const latest = await read();
  expect(latest.groups[0].ready).toBe(false);
  expect(latest.failures).toEqual(
    expect.arrayContaining(["keepalived.service", "tunnel-forwarding", "default-route"]),
  );
  lan.addr_info.push({ local: "198.51.100.10" });
  expect((await read()).groups[1].owner).toBe("conflict");
  s.records.set("/run/vrrp.pid", "invalid");
  await expect(status(config, { io: s.fs })).rejects.toThrow();
  await expect(read()).rejects.toThrow();
});
