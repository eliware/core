import verifyKeepalivedProcess from "./process.mjs";
import waitForVrrpSnapshot from "./snapshot/delay.mjs";

const maximumSignal = 64;

export default async function requestVrrpSnapshot(
  metric,
  {
    run,
    verifyProcess = verifyKeepalivedProcess,
    signalProcess = process.kill,
    wait,
    vrrpDelayMs = 50,
    timeoutMs = 10_000,
  },
) {
  const pid = await verifyProcess(metric);
  if (!pid) return;
  const { stdout } = await run(`/proc/${pid}/exe`, ["--signum=JSON"], { timeout: timeoutMs });
  const signal = Number(stdout.trim());
  if (!Number.isSafeInteger(signal) || signal <= 0 || signal > maximumSignal) return;
  await signalProcess(pid, signal);
  await waitForVrrpSnapshot(vrrpDelayMs, wait);
}
