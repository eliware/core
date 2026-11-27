export default function registerApplicationShutdown({
  dependencies,
  server,
  webhookServer,
  log,
  monitors,
  readiness,
  isListening,
}) {
  const shutdownHook = dependencies.createShutdownHook({
    server,
    webhookServer,
    log,
    stopHealthMonitor: monitors.health.stop,
    stopMetricsMonitor: monitors.metrics.stop,
    stopSystemdEventMonitor: monitors.systemdEvent.stop,
    stopPeerMonitor: monitors.peer.stop,
    isListening,
  });
  dependencies.registerSignals({
    log,
    shutdownHook: async () => {
      readiness.markNotReady();
      return shutdownHook();
    },
  });
  return shutdownHook;
}
