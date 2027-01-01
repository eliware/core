import createFailureStatus from "./failure-status.mjs";
import notifyDeployment from "./notify.mjs";

export default async function handleDeploymentFailure({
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
  previousCommit,
  reloadStarted,
  dependenciesAttempted,
  catalogActions,
  steps,
  status,
  releaseLock,
  notify,
}) {
  let recovery;
  let recoveryError;
  let recoveryFailed = false;
  if (previousCommit) {
    try {
      recovery = await recover({
        run,
        repositoryPath,
        previousCommit,
        reloadStarted,
        dependenciesAttempted,
        steps,
        ...(catalogActions !== undefined ? { catalogActions } : {}),
      });
    } catch (failure) {
      recoveryFailed = true;
      recoveryError = failure;
    }
  }
  status.set({
    revision: githubPayload?.after,
    ...createFailureStatus({
      error,
      event,
      runId,
      recovery,
      recoveryError,
      recoveryFailed,
      startedAt,
      steps,
      now,
    }),
  });
  releaseLock();
  await notifyDeployment({ status, notify, branch, githubPayload });
}
