export default function createSafeReleaseDeploymentLock({ releaseLock, status }) {
  return () => {
    try {
      releaseLock?.();
    } catch {
      status.update({ lockReleaseError: "Deployment lock cleanup failed." });
    }
  };
}
