import replayConfiguration from "../recovery/replay/configuration.mjs";
import rollback from "./rollback.mjs";
import isCoreRestart from "../core/is-restart.mjs";

export default async function restore(payload, steps, { run, checkReady }) {
  try {
    await rollback(payload, steps, run);
    await replayConfiguration({
      run,
      repositoryPath: payload.repositoryPath,
      steps,
      catalogActions: Array.isArray(payload.catalogActions)
        ? payload.catalogActions.filter((action) => !isCoreRestart(action, payload.serviceUnit))
        : undefined,
    });
    await run("systemctl", ["restart", payload.serviceUnit]);
    steps.push({ name: "restart Core with previous version", status: "passed" });
    await checkReady(payload.port, payload.serviceUnit, run);
    steps.push({ name: "check Core health after rollback", status: "passed" });
    return {
      recovered: true,
      message: "Previous commit and dependencies were restored, and Core passed its health check.",
    };
  } catch (error) {
    steps.push({
      name: "restore Core after failed restart",
      status: "failed",
      detail: String(error.message).slice(0, 300),
    });
    return { recovered: false, message: `Recovery failed: ${String(error.message).slice(0, 200)}` };
  }
}
