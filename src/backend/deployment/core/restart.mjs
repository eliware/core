import hasCoreVersionChanged from "./version-change.mjs";
import isCoreRestart from "./is-restart.mjs";

export default async function restartCoreAfterUpdate({
  previousVersion,
  environmentChanged,
  readVersion,
  scheduleRestart,
  run,
  runId,
  repositoryPath,
  previousCommit,
  catalogActions,
  steps,
  status,
  serviceUnit,
  port,
  branch,
  githubPayload,
}) {
  const versionChanged = await hasCoreVersionChanged(previousVersion, readVersion, repositoryPath);
  const unitRestart = catalogActions?.some((action) => isCoreRestart(action, serviceUnit));
  if (!versionChanged && !unitRestart && !environmentChanged) return false;
  const restartStatus = status.get();
  if (steps) restartStatus.steps = structuredClone(steps);
  restartStatus.currentStep = "restart Core service";
  restartStatus.steps.push({ name: "restart Core service", status: "running" });
  status.set(restartStatus);
  try {
    await scheduleRestart({
      run,
      runId,
      repositoryPath,
      previousCommit,
      catalogActions,
      status: restartStatus,
      readStatus: () => status.get(),
      serviceUnit,
      port,
      branch,
      githubPayload,
    });
  } catch (error) {
    if (!error.handoffUnknown) throw error;
    const current = status.get();
    if (current.status === "running") {
      status.set({ ...current, currentStep: "Core worker handoff unknown", error: error.message });
    }
  }
  return true;
}
