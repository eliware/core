import { spawnSync } from "node:child_process";

export default function isRestartActive(status, run = spawnSync) {
  if (status?.status !== "running" || !/^[0-9]+$/u.test(String(status.runId))) return false;
  const result = run(
    "systemctl",
    ["is-active", "--quiet", `eliware-core-restart-${status.runId}.service`],
    { timeout: 5000 },
  );
  if (result.error || result.status === null) throw new Error("Cannot check the Core worker.");
  if (result.status === 0) return true;
  if (result.status === 3 || result.status === 4) return false;
  throw new Error("Cannot check the Core worker.");
}
