import createLockLifecycle from "../lock/lifecycle.mjs";

export default function createAdmissionLockLifecycle() {
  let active = false;
  let pendingRelease;

  return {
    isActive: () => active,
    retryPendingRelease() {
      if (!pendingRelease) return true;
      try {
        pendingRelease();
        return true;
      } catch {
        return false;
      }
    },
    start(releaseLock) {
      active = true;
      return createLockLifecycle(releaseLock, {
        onReleased: () => {
          active = false;
          pendingRelease = undefined;
        },
        onRetry: (retry) => {
          active = false;
          pendingRelease = retry;
        },
      });
    },
  };
}
