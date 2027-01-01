import audit from "../audit.mjs";
import handleDeploymentFailure from "./failure.mjs";
import completeDeployment from "./completion.mjs";
import createDeploymentOperations from "./operations.mjs";
import prepareDeployment from "./prepare-deployment.mjs";
import restartCoreAfterUpdate from "./core/restart.mjs";
import createSafeReleaseDeploymentLock from "./lock/safe-release.mjs";
import isCoreRestart from "./core/is-restart.mjs";

export default async function executeDeployment({
  event,
  runId,
  releaseLock,
  githubPayload,
  repositoryPath,
  branch,
  run,
  recover,
  now,
  readVersion,
  loadCatalog,
  scheduleRestart,
  serviceUnit,
  dashboardPort,
  status,
  notify,
}) {
  let startedAt;
  const steps = [];
  const deploymentState = { reloadStarted: false };
  const releaseLockSafely = createSafeReleaseDeploymentLock({ releaseLock, status });
  const operations = createDeploymentOperations({ repositoryPath, run, steps, status });
  try {
    startedAt = now().toISOString();
    status.set({
      runId,
      event,
      revision: githubPayload?.after,
      status: "running",
      startedAt,
      finishedAt: null,
      steps,
    });
    await prepareDeployment({
      revision: githubPayload?.after,
      repositoryPath,
      branch,
      run,
      readVersion,
      loadCatalog,
      serviceUnit,
      runStep: operations.step,
      verifyCleanWorktree: operations.verifyCleanWorktree,
      steps,
      state: deploymentState,
      onStart: operations.onStart,
    });
    const restartScheduled = await restartCoreAfterUpdate({
      previousVersion: deploymentState.previousCoreVersion,
      environmentChanged: deploymentState.environmentChanged,
      readVersion,
      scheduleRestart,
      run,
      runId,
      repositoryPath,
      previousCommit: deploymentState.previousCommit,
      catalogActions: deploymentState.catalogActions,
      steps,
      status,
      serviceUnit,
      port: dashboardPort,
      branch,
      githubPayload,
    });
    if (restartScheduled) {
      releaseLockSafely();
      return;
    }
    const finishedAt = now().toISOString();
    await completeDeployment({
      status,
      runId,
      event,
      startedAt,
      finishedAt,
      steps,
      releaseLock: releaseLockSafely,
      notify,
      branch,
      githubPayload,
    });
  } catch (error) {
    await handleDeploymentFailure({
      error,
      event,
      runId,
      branch,
      githubPayload,
      repositoryPath,
      run,
      recover,
      now,
      startedAt,
      previousCommit: deploymentState.previousCommit,
      reloadStarted: deploymentState.reloadStarted,
      dependenciesAttempted: deploymentState.dependenciesAttempted,
      catalogActions: deploymentState.catalogActions?.filter(
        (action) => !isCoreRestart(action, serviceUnit),
      ),
      steps,
      status,
      releaseLock: releaseLockSafely,
      notify,
    });
  } finally {
    releaseLockSafely();
    audit("github", "deploy", branch, status.get().status);
  }
}
