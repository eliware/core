import requireEnforcing from "../enforcing.mjs";
import { realpathSync, lstatSync } from "node:fs";
import { join } from "node:path";
import { execFile as nodeExecFile } from "node:child_process";
import { promisify } from "node:util";

const execFile = promisify(nodeExecFile);

export default function runDeploymentCommand(command, args, options) {
  if (command === "git" && ["status", "fetch"].includes(args[0])) {
    requireEnforcing("deploy");
    if (
      realpathSync(options.cwd) !== options.cwd ||
      !lstatSync(join(options.cwd, ".git")).isDirectory()
    )
      throw new Error("Use an absolute router checkout without links.");
  }
  return execFile(command, args, options);
}
