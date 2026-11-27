import { readFile as nodeReadFile, readlink as nodeReadlink } from "node:fs/promises";
import verifyKeepalivedProcess from "./process.mjs";

const maximumSignal = 64;

export default async function requestVrrpSnapshot(
  metric,
  {
    run,
    readFile = nodeReadFile,
    readlink = nodeReadlink,
    signalProcess = process.kill,
    wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)),
    vrrpDelayMs = 50,
    timeoutMs = 10_000,
  },
) {
  const pid = await verifyKeepalivedProcess(metric, { readFile, readlink });
  if (!pid) return;
  const { stdout } = await run(`/proc/${pid}/exe`, ["--signum=JSON"], { timeout: timeoutMs });
  const signal = Number(stdout.trim());
  if (!Number.isSafeInteger(signal) || signal <= 0 || signal > maximumSignal) return;
  await signalProcess(pid, signal);
  await wait(vrrpDelayMs);
}
