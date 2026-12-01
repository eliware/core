import { execFile as nodeExecFile } from "node:child_process";
import { promisify } from "node:util";

const execFile = promisify(nodeExecFile);

export default function getRouterCommandRunner({ run = execFile, timeoutMs = 10_000 } = {}) {
  return { run, timeoutMs };
}
