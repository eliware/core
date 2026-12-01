import notifyDeployment from "./notify.mjs";

export default async function completeDeployment({
  status,
  runId,
  event,
  startedAt,
  finishedAt,
  steps,
  releaseLock,
  notify,
  branch,
  githubPayload,
}) {
  status.set({ ...status.get(), runId, event, status: "succeeded", startedAt, finishedAt, steps });
  releaseLock();
  await notifyDeployment({ status, notify, branch, githubPayload });
}
