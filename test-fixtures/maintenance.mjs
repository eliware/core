import * as fs from "node:fs";
import site from "./transition.mjs";
import policy from "../src/transition/policy.mjs";
import status from "../src/ha/status.mjs";
import ha from "../src/ha/command.mjs";
import command from "../src/cli/system-command.mjs";

const fixture = site();
const config = policy(fixture.fs, null, "lab-a");
const journal = "/etc/eliware/core/ha-state.json";
function file(path, id) {
  if (typeof path !== "string") return path;
  if (path === "/etc/eliware/core" || path === "/etc/eliware") return "/run";
  if (path === "/run/vrrp.pid") return "/run/v" + id;
  return path
    .replace(journal, "/run/ha" + id + ".json")
    .replace(/(core-election-[a-z]+)\./u, "$1" + id + ".");
}
function io(id) {
  const result = { ...fs };
  for (const name of ["lstatSync", "readFileSync", "openSync"])
    result[name] = (path, ...args) => fs[name](file(path, id), ...args);
  result.renameSync = (from, to) => fs.renameSync(file(from, id), file(to, id));
  return result;
}
const inspect = async (id) => {
  const run = async (tool, args, options) => {
    if (tool.endsWith("systemctl")) return { stdout: "" };
    return command("/usr/bin/nsenter", ["--net=/run/netns/r" + id, "--", tool, ...args], options);
  };
  const host = id === 1 ? config : { ...config, router: config.peer, peer: config.router };
  return status(host, {
    io: io(id),
    run,
    wan: async () => 0,
    tunnel: () => (fs.existsSync("/run/broken") ? 1 : 0),
  });
};
const run = async () => {
  if (fs.existsSync("/run/offline")) throw new Error();
  return { stdout: JSON.stringify(await inspect(2)) };
};
process.exitCode = await ha(process.argv.slice(2), {
  io: io(1),
  load: () => config,
  inspect: () => inspect(1),
  run,
  write: console.log,
});
