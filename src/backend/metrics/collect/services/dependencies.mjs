import run from "./adapters/command.mjs";
import readFile from "./adapters/file.mjs";
import socket from "./adapters/socket.mjs";
import now from "./adapters/clock.mjs";

export default function createServiceMetricDependencies(dependencies = {}) {
  return {
    run,
    readFile,
    socket,
    now,
    timeoutMs: 10_000,
    ...dependencies,
  };
}
