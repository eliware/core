import operation from "../operation.mjs";
import { createSnowflakeGenerator } from "@eliware/common";
import createDeploymentStatus from "./status.mjs";
import reportSetupFailure from "./setup-failure.mjs";
import createDeploymentAdmission from "./admission.mjs";
import createPersistedStatus from "./persisted-status.mjs";
import executeDeployment from "./execute.mjs";
import isRestartActive from "./admission/restart-active.mjs";

export default function assembleDeploymentManager({
  repositoryPath,
  branch,
  notify,
  run,
  recover,
  now,
  createRunId,
  snowflake,
  acquireLock,
  loadCatalog,
  readVersion,
  scheduleRestart,
  serviceUnit,
  dashboardPort,
}) {
  const persistedStatus = createPersistedStatus(repositoryPath);
  const status = createDeploymentStatus(
    persistedStatus.load(),
    persistedStatus.save,
    persistedStatus.load,
  );
  const generateRunId = createRunId ?? createSnowflakeGenerator(snowflake);
  const admit = createDeploymentAdmission({
    repositoryPath,
    generateRunId,
    acquireLock,
    restartIsActive: () => isRestartActive(status.get()),
    reportSetupFailure: (error, event, runId, githubPayload) =>
      reportSetupFailure({ error, event, runId, githubPayload, branch, status, notify, now }),
  });
  const execute = (event, runId, releaseLock, githubPayload) =>
    operation(runId, () =>
      executeDeployment({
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
      }),
    );
  return { start: (event, payload) => admit(event, execute, payload), getStatus: status.get };
}
