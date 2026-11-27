export default function createFailureStatus({
  error,
  event,
  runId,
  recovery,
  recoveryError,
  recoveryFailed = false,
  startedAt,
  steps,
  now,
}) {
  return {
    runId,
    event,
    status: "failed",
    failedStep: error?.stepName ?? "repository check",
    error: String(error?.message ?? error).slice(0, 300),
    recovery: recoveryFailed
      ? `Recovery failed: ${String(recoveryError?.message ?? recoveryError).slice(0, 200)}`
      : recovery,
    startedAt,
    finishedAt: now().toISOString(),
    steps: recoveryFailed
      ? [...steps, { name: "restore previous commit", status: "failed" }]
      : steps,
  };
}
