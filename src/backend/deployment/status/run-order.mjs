export default function isOlderDeploymentRun(incoming, existing) {
  if (!existing || incoming?.runId === existing.runId) return false;
  const incomingStart = Date.parse(incoming?.startedAt ?? "");
  const existingStart = Date.parse(existing?.startedAt ?? "");
  if (Number.isFinite(incomingStart) && Number.isFinite(existingStart)) {
    if (incomingStart !== existingStart) return incomingStart < existingStart;
    try {
      return BigInt(incoming.runId) < BigInt(existing.runId);
    } catch {
      return true;
    }
  }
  return false;
}
