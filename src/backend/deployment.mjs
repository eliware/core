import { execFile as nodeExecFile } from "node:child_process";
import { promisify } from "node:util";
import assembleDeploymentManager from "./deployment/manager.mjs";
import recoverDeployment from "./deployment/recovery-unit.mjs";
import acquireDeploymentLock from "./deployment/lock.mjs";
import loadServiceCatalog from "../service-catalog/load.mjs";
import readCoreVersion from "./deployment/core/version.mjs";
import scheduleCoreRestart from "./deployment/schedule-restart.mjs";

const execFile = promisify(nodeExecFile);

export default function createDeploymentManager({
  repositoryPath,
  branch = "main",
  notify = async () => {},
  run = (command, args, options) => execFile(command, args, { ...options, windowsHide: true }),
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
