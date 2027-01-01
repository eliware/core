import * as runtime from "node:fs";
import { existsSync } from "node:fs";
import site from "./transition.mjs";
import election from "../src/election/check.mjs";
import load from "../src/transition/policy.mjs";
import command from "../src/cli/system-command.mjs";

const [id, name, root] = process.argv.slice(2);
const s = site();
const state = "/run/ha" + id + ".json";
if (existsSync(state))
  s.records.set("/etc/eliware/core/ha-state.json", runtime.readFileSync(state, "utf8"));
const machineId = id.repeat(32);
const source = "192.0.2." + id;
const approval = {
  machineId,
  source,
  authorization: "existing",
  stableSeconds: id + name === "1edge" || id + name === "2second" ? 2 : 4,
};
s.records.set("/etc/machine-id", machineId);
if (!existsSync("/run/hold-" + id + "-" + name))
  s.records.set("/etc/eliware/core/election-" + name + id + ".json", JSON.stringify(approval));
const via = "192.0.2." + (3 - Number(id));
const run = (file, args, options) => {
  if (file.endsWith("/systemctl")) return { stdout: "active" };
  if (file.endsWith("/vtysh"))
    return { stdout: JSON.stringify({ peers: { [via]: { state: "Idle" } } }) };
  return command(file.endsWith("/wg") ? root + file : file, args, options);
};
process.exitCode = await election([name + id], {
  runtime,
  uid: process.getuid(),
  io: s.fs,
  run,
  write: console.log,
  load: (io) => load(io, name, "lab-a"),
  wan: () => ({ device: "eth1", gateway: "198.51.100.254", metric: 10, repairFrom: [] }),
  routing: () => ({ group: name + id, via, peers: [{ address: via }] }),
});
