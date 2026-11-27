import notifyDeployment from "./notify.mjs";
import restore from "./restart-worker/restore.mjs";
import createRestartStatusUpdater from "./restart-worker/status.mjs";
import persistStatusSafely from "./restart-worker/persist-status-safely.mjs";
import createNotificationStatusAdapter from "./restart-worker/notification-status.mjs";

export default async function runRestartWorker(payload, { run, checkReady, saveStatus, notify }) {
  const steps = payload.status.steps;
  const status = createRestartStatusUpdater(payload);
  let activeStep;
  try {
    activeStep = steps.findLast((step) => step.name === "restart Core service");
    await saveStatus(payload.status);
    await run("systemctl", ["restart", payload.serviceUnit]);
    status.markRestartPassed(activeStep);
    activeStep = status.startHealthCheck();
    await checkReady(payload.port, payload.serviceUnit, run);
    status.markHealthCheckPassed(activeStep);
    status.markSucceeded(new Date().toISOString());
  } catch (error) {
    activeStep = status.markFailed(activeStep, error);
    payload.status.recovery = await restore(payload, steps, { run, checkReady });
    payload.status.finishedAt = new Date().toISOString();
  }
  status.finish();
  await persistStatusSafely(saveStatus, payload.status);
  await notifyDeployment({
    status: createNotificationStatusAdapter(payload.status),
    notify,
    branch: payload.branch,
    githubPayload: payload.githubPayload,
  });
  await persistStatusSafely(saveStatus, payload.status);
}
