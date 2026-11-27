import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createLogger, registerHandlers, registerSignals } from "@eliware/common";
import registerWebRoutes from "../http.mjs";
import loadRuntimeConfig from "./config.mjs";
import createWebServer from "../server.mjs";
import createShutdownHook from "../shutdown.mjs";
import registerStatusRoutes from "../status-routes.mjs";
import createHealthMonitor from "../health-monitor.mjs";
import createMetricsMonitor from "../metrics-monitor.mjs";
import createSystemdEventMonitor from "../systemd-event-monitor.mjs";
import readSystemdUnitState from "../systemd/read-unit-state.mjs";
import createDeploymentManager from "../deployment.mjs";
import sendDiscordNotification from "../discord-notifier.mjs";
import registerWebhookRoutes from "../webhook-routes.mjs";
import createPeerMonitor from "../peer-monitor.mjs";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

export const runtimeDependencies = {
  loadConfig: loadRuntimeConfig,
  createLogger,
  registerHandlers,
  registerSignals,
  createServer: createWebServer,
  registerWebRoutes,
  createShutdownHook,
  registerStatusRoutes,
  createHealthMonitor,
  createMetricsMonitor,
  createPeerMonitor,
  createSystemdEventMonitor,
  readSystemdUnitState,
  createDeploymentManager,
  sendDiscordNotification,
  registerWebhookRoutes,
  resolve: (...paths) => resolve(packageRoot, ...paths),
};
