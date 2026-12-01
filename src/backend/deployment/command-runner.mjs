import { execFile as nodeExecFile } from "node:child_process";
import { promisify } from "node:util";

const execFile = promisify(nodeExecFile);

export default function runDeploymentCommand(command, args, options) {
  return execFile(command, args, { ...options, windowsHide: true });
}
