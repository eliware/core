import { expect, test } from "@jest/globals";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createLogger, registerHandlers, registerSignals } from "@eliware/common";
import registerWebRoutes from "../../../src/backend/http.mjs";
import loadRuntimeConfig from "../../../src/backend/runtime/config.mjs";
import { runtimeDependencies } from "../../../src/backend/runtime/wiring.mjs";
import createWebServer from "../../../src/backend/server.mjs";
import createShutdownHook from "../../../src/backend/shutdown.mjs";
import registerStatusRoutes from "../../../src/backend/status-routes.mjs";
import createHealthMonitor from "../../../src/backend/health-monitor.mjs";
import createMetricsMonitor from "../../../src/backend/metrics-monitor.mjs";
import createPeerMonitor from "../../../src/backend/peer-monitor.mjs";
import createSystemdEventMonitor from "../../../src/backend/systemd-event-monitor.mjs";
import readSystemdUnitState from "../../../src/backend/systemd/read-unit-state.mjs";
import createDeploymentManager from "../../../src/backend/deployment.mjs";
import sendDiscordNotification from "../../../src/backend/discord-notifier.mjs";
import registerWebhookRoutes from "../../../src/backend/webhook-routes.mjs";

test("assembles the production application dependencies", () => {
  expect(runtimeDependencies).toEqual({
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
    resolve: expect.any(Function),
  });
});

test("resolves web assets from the installed package directory", () => {
  const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
  expect(runtimeDependencies.resolve("public")).toBe(resolve(packageRoot, "public"));
  expect(runtimeDependencies.resolve("dist")).toBe(resolve(packageRoot, "dist"));
});
