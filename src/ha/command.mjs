import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import enforce from "../backend/enforcing.mjs";
import policy from "../transition/policy.mjs";
import checkPath from "../sops/path.mjs";
import journal from "./journal.mjs";
import operate from "./operate.mjs";
import status from "./status.mjs";

export default async function ha(
  args,
  {
    write,
    run,
    uid = process.getuid(),
    check = enforce,
    io = fs,
    load = policy,
    lock = execFileSync,
    inspect = status,
    wait,
    now,
  },
) {
  const [action, mode] = args;
  const operation = action === "maintenance" ? mode : action;
  if (
    !(
      args.length === 1 && ["status", "check", "history", "verify", "switchover"].includes(action)
    ) &&
    !(args.length === 2 && action === "maintenance" && ["enter", "exit"].includes(mode))
  ) {
    write(
      "Use core-cli ha status, check, history, verify, switchover or maintenance <enter|exit>.",
    );
    return 2;
  }
  try {
    if (uid !== 0) throw new Error();
    check("ha");
    const config = load(io, null);
    const local = () => inspect(config, { io, run });
    const remote = async () => {
      const peer = config.peer;
      if (!peer) throw new Error();
      const args = [
        "-T",
        "-o",
        "BatchMode=yes",
        "-o",
        "StrictHostKeyChecking=yes",
        "-o",
        "ConnectTimeout=3",
        "-o",
        "ForwardAgent=no",
        "-o",
        "ClearAllForwardings=yes",
        "root@" + peer,
        "/eliware/" + peer + "/node_modules/.bin/core-cli ha status",
      ];
      const { stdout } = await run("/usr/bin/ssh", args, {
        timeout: 15000,
        killSignal: "SIGKILL",
        maxBuffer: 65536,
        env: { PATH: "/usr/sbin:/usr/bin", LC_ALL: "C" },
      });
      return JSON.parse(stdout);
    };
    const execute = async () => {
      const result = await operate(operation, { local, remote, state: journal(io), wait, now });
      write(JSON.stringify(result));
      return result.ok === false ? 1 : 0;
    };
    if (["status", "history"].includes(operation)) return await execute();
    const path = "/run/core-ha.lock";
    checkPath(io, path);
    const fd = io.openSync(path, "a", 0o600);
    try {
      lock("/usr/bin/flock", ["-n", "3"], {
        timeout: 2000,
        stdio: ["ignore", "ignore", "pipe", fd],
      });
      return await execute();
    } finally {
      io.closeSync(fd);
    }
  } catch {
    write("Core cannot confirm the local policy, lock or maintenance state.");
    return 1;
  }
}
