export default function safelyReleaseDeploymentLock({ releaseLock, status }) {
  try {
    releaseLock?.();
  } catch {
    status.update({ lockReleaseError: "Deployment lock cleanup failed." });
  }
}
