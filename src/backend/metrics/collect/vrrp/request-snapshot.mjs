import verifyKeepalivedProcess from "./process.mjs";

const maximumSignal = 64;

export default async function requestVrrpSnapshot(
  metric,
  {
    run,
    verifyProcess = verifyKeepalivedProcess,
    signalProcess = process.kill,
    wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)),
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
  await wait(vrrpDelayMs);
}
