import hasCoreVersionChanged from "./version-change.mjs";
import isCoreRestart from "./is-restart.mjs";

export default async function restartCoreAfterUpdate({
  previousVersion,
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
  if (!versionChanged && !unitRestart) return false;
  const restartStatus = status.get();
  if (steps) restartStatus.steps = structuredClone(steps);
  restartStatus.currentStep = "restart Core service";
  restartStatus.steps.push({ name: "restart Core service", status: "running" });
  status.set(restartStatus);
  await scheduleRestart({
    run,
    runId,
    repositoryPath,
    previousCommit,
    catalogActions,
    status: restartStatus,
    serviceUnit,
    port,
    branch,
    githubPayload,
  });
  return true;
}
