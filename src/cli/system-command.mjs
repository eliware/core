import requireEnforcing from "../backend/enforcing.mjs";
import { execFile as nodeExecFile } from "node:child_process";
import { promisify } from "node:util";

const execFile = promisify(nodeExecFile);

export default function runSystemCommand(command, args, ...options) {
  if (command === "systemctl" && ["reload", "restart"].includes(args[0])) requireEnforcing(args[0]);
  return execFile(command, args, ...options);
}
