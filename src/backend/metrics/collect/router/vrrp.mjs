import { execFile as nodeExecFile } from "node:child_process";
import { promisify } from "node:util";
import collectVrrp from "../vrrp.mjs";

const execFile = promisify(nodeExecFile);

export default function collectRouterVrrp(
  metric,
  {
    run = execFile,
    readFile,
    readlink,
    verifyProcess,
    signalProcess,
    vrrpDelayMs = 50,
    wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)),
    timeoutMs = 10_000,
  } = {},
) {
  return collectVrrp(metric, {
    run,
    readFile,
    readlink,
    verifyProcess,
    signalProcess,
    vrrpDelayMs,
    wait,
    timeoutMs,
  });
}
