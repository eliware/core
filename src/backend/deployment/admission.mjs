import createAdmissionLockLifecycle from "./admission/lock-lifecycle.mjs";

export default function createDeploymentAdmission({
  repositoryPath,
  generateRunId,
  acquireLock,
  reportSetupFailure,
  restartIsActive = () => false,
}) {
  const lockLifecycle = createAdmissionLockLifecycle();
  return function admit(event, execute, githubPayload) {
    if (!repositoryPath) return { accepted: false, status: "unconfigured" };
    if (lockLifecycle.isActive()) return { accepted: false, status: "busy" };
    if (!lockLifecycle.retryPendingRelease()) return { accepted: false, status: "busy" };
    let runId;
    try {
      runId = generateRunId();
    } catch {
      return { accepted: false, status: "unavailable" };
    }
    let releaseLock;
    try {
      releaseLock = acquireLock(repositoryPath);
    } catch (error) {
      return {
        accepted: false,
        status: error?.message?.includes("deployment process is active") ? "busy" : "unavailable",
      };
    }
    const release = lockLifecycle.start(releaseLock);
    try {
      if (restartIsActive()) {
        release();
        return { accepted: false, status: "busy" };
      }
    } catch {
      try {
        release();
      } catch {}
      return { accepted: false, status: "unavailable" };
    }
    void execute(event, runId, release, githubPayload)
      .catch(async (error) => {
        try {
          release();
        } catch {
          // Preserve setup failure reporting when lock cleanup also fails.
        }
        await reportSetupFailure(error, event, runId, githubPayload);
      })
      .catch(() => {});
    return { accepted: true, runId };
  };
}
