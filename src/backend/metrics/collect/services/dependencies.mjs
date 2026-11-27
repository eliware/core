import { execFile as nodeExecFile } from "node:child_process";
import { readFile as nodeReadFile } from "node:fs/promises";
import { promisify } from "node:util";
import readSocket from "../../socket-reader.mjs";

const execFile = promisify(nodeExecFile);

export default function createServiceMetricDependencies(dependencies = {}) {
  return {
    run: execFile,
    readFile: nodeReadFile,
    socket: readSocket,
    now: () => new Date(),
    timeoutMs: 10_000,
    ...dependencies,
  };
}
