import replication from "./replication.mjs";
import { expect, jest } from "@jest/globals";
import transition from "../src/transition/command.mjs";
import site from "./transition.mjs";
import load from "../src/transition/policy.mjs";
export default function setup() {
  const s = site();
  const replica = replication(s.fs);
  const events = [],
    calls = [];
  const options = {
    io: replica.io,
    uid: 0,
    now: () => 1700000000000,
    check: jest.fn(),
    write: (line) => events.push(JSON.parse(line)),
    load: (io, name) => load(io, name, "lab-a"),
    exec: (file, args, params) => {
      calls.push(args);
      if (file.endsWith("conntrackd")) return replica.run(args);
      expect(params.timeout).toBe(5000);
      if (args[1] === "address")
        return JSON.stringify([
          { ifname: "eth0", flags: ["UP"], addr_info: s.count ? [{ local: "192.0.2.9" }] : [] },
          {
            ifname: "eth1",
            flags: ["UP"],
            addr_info: s.count === 2 ? [{ local: "198.51.100.9" }, { local: "198.51.100.10" }] : [],
          },
        ]);
      if (args[2] === "link")
        return JSON.stringify([
          {
            ifname: "wg0",
            linkinfo: { info_kind: "wireguard" },
            flags: s.count === 2 ? ["UP"] : [],
          },
        ]);
      if (args[2] === "route")
        return JSON.stringify(s.count === 2 ? [{ dev: "wg0", dst: s.group.route }] : []);
      return s.inactive ? "inactive" : "active";
    },
    wan: () => ({ device: "eth1" }),
    repair: async (args, { run, write, load }) => {
      run("ip", []);
      write("");
      load();
      return 0;
    },
  };
  const call = (cause, offset, name = "edge") =>
    transition(
      [name, cause, ...(offset === undefined ? [] : [String(options.now() + offset)])],
      options,
    );
  return Object.assign(s, {
    events,
    calls,
    options,
    call,
    count: 2,
    state: () => JSON.parse(s.records.get("/run/core-transition-edge.json")),
  });
}
