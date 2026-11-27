import { expect, jest, test } from "@jest/globals";
import registerApplicationShutdown from "../../src/backend/application-shutdown.mjs";

test("registers a shutdown callback that marks readiness before stopping", async () => {
  const shutdown = jest.fn().mockResolvedValue(undefined);
  const registerSignals = jest.fn();
  const dependencies = {
    createShutdownHook: jest.fn(() => shutdown),
    registerSignals,
  };
  const readiness = { markNotReady: jest.fn() };
  const monitors = {
    health: { stop: jest.fn() },
    metrics: { stop: jest.fn() },
    systemdEvent: { stop: jest.fn() },
    peer: { stop: jest.fn() },
  };
  const options = { dependencies, server: {}, webhookServer: {}, log: {}, monitors, readiness };

  expect(registerApplicationShutdown(options)).toBe(shutdown);
  expect(dependencies.createShutdownHook).toHaveBeenCalledWith({
    server: options.server,
    webhookServer: options.webhookServer,
    log: options.log,
    stopHealthMonitor: monitors.health.stop,
    stopMetricsMonitor: monitors.metrics.stop,
    stopSystemdEventMonitor: monitors.systemdEvent.stop,
    stopPeerMonitor: monitors.peer.stop,
    isListening: undefined,
  });
  await registerSignals.mock.calls[0][0].shutdownHook();
  expect(readiness.markNotReady).toHaveBeenCalledTimes(1);
  expect(shutdown).toHaveBeenCalledTimes(1);
});
