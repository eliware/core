import assembleDeploymentManager from "./deployment/manager.mjs";
import recoverDeployment from "./deployment/recovery-unit.mjs";
import acquireDeploymentLock from "./deployment/lock.mjs";
import loadServiceCatalog from "../service-catalog/load.mjs";
import readCoreVersion from "./deployment/core/version.mjs";
import scheduleCoreRestart from "./deployment/schedule-restart.mjs";
import runDeploymentCommand from "./deployment/command-runner.mjs";

export default function createDeploymentManager({
  repositoryPath,
  branch = "main",
  notify = async () => {},
  run = runDeploymentCommand,
  recover = recoverDeployment,
  now = () => new Date(),
  createRunId,
  snowflake = {},
  acquireLock = acquireDeploymentLock,
  loadCatalog = loadServiceCatalog,
  readVersion = readCoreVersion,
  scheduleRestart = scheduleCoreRestart,
  serviceUnit = "core.service",
  dashboardPort = 9300,
} = {}) {
  return assembleDeploymentManager({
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
  });
}
