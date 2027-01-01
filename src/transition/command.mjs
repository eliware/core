import saveHistory from "./history.mjs";
import * as fs from "node:fs";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import enforce from "../backend/enforcing.mjs";
import checkPath from "../sops/path.mjs";
import route from "../wan/route.mjs";
import wanPolicy from "../wan/policy.mjs";
import policy from "./policy.mjs";
import coordinate from "./coordinate.mjs";

const events = ["master", "backup", "fault", "stop", "address"];
const controls = ["recover", "maintenance", "resume"];
export default async function transition(
  args,
  {
    write,
    io = fs,
    exec = execFileSync,
    uid = process.getuid(),
    check = enforce,
    load = policy,
    repair = route,
    wan = wanPolicy,
    now = Date.now,
  },
) {
  const [name, cause, time] = args;
  const event = events.includes(cause);
  if (
    !/^[a-z][a-z0-9-]{0,31}$/u.test(name) ||
    (event
      ? args.length !== 3 || !/^\d{13}$/u.test(time)
      : args.length !== 2 || !controls.includes(cause))
  ) {
    write(
      "Use core-cli transition <group> <master|backup|fault|stop|address> <milliseconds> or <group> <recover|maintenance|resume>.",
    );
    return 2;
  }
  const id = randomUUID();
  const steps = [];
  const record = (operation, result) => {
    const timestamp = now();
    if (operation !== "replication") steps.push({ operation, result, timestamp });
    write(
      JSON.stringify({
        caller: "uid-" + uid,
        transitionId: id,
        operation,
        target: name,
        cause,
        result,
        timestamp,
      }),
    );
  };
  try {
    if (uid !== 0) throw new Error();
    check("transition");
    const group = load(io, name);
    const base = "/run/core-transition-" + name;
    checkPath(io, base + ".lock");
    const fd = io.openSync(base + ".lock", "a", 0o600);
    try {
      const execute = (lock, file, ...params) =>
        exec(file, params, {
          stdio: ["ignore", "pipe", "pipe", lock],
          encoding: "utf8",
          timeout: 5000,
          killSignal: "SIGKILL",
          env: { PATH: "/usr/sbin:/usr/bin", LC_ALL: "C" },
        }).trim();
      const command = (...args) => execute(fd, ...args);
      const lockedRepair = async (...args) => {
        const lock = "/run/core-wan-repair.lock";
        checkPath(io, lock);
        const handle = io.openSync(lock, "a", 0o600);
        try {
          execute(handle, "/usr/bin/flock", "-x", "-w", "4", "3");
          return await repair(...args);
        } finally {
          io.closeSync(handle);
        }
      };
      command("/usr/bin/flock", "-x", "-w", "4", "3");
      const path = base + ".json";
      const prior = checkPath(io, path)
        ? JSON.parse(io.readFileSync(path, "utf8"))
        : { state: "initializing", stamp: 0 };
      if (prior.version !== undefined && prior.version !== 1) throw new Error();
      const stamp = event ? Number(time) : now();
      if (event && (stamp <= prior.stamp || stamp < now() - 30000 || stamp > now() + 1000)) {
        record("event", "ignored");
        return 0;
      }
      const startedAt = now();
      let outcome = 1;
      try {
        outcome = await coordinate({
          io,
          command,
          group,
          record,
          prior,
          cause,
          event,
          stamp,
          id,
          base,
          path,
          now,
          wan,
          repair: lockedRepair,
          check,
          uid,
        });
        return outcome;
      } finally {
        const entry = {
          transitionId: id,
          cause,
          stamp,
          startedAt,
          finishedAt: now(),
          outcome,
          steps,
        };
        if (!saveHistory(io, name, entry)) record("history", "failed");
      }
    } finally {
      io.closeSync(fd);
    }
  } catch {
    record("transition", "denied");
    return 1;
  }
}
