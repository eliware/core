export default function createShutdownHook({
  server,
  webhookServer,
  log,
  stopHealthMonitor = () => {},
  stopMetricsMonitor = () => {},
  stopSystemdEventMonitor = () => {},
  stopPeerMonitor = () => {},
  isListening,
}) {
  let stopped = false;
  let shutdownPromise;

  return function shutdown() {
    if (stopped) return Promise.resolve();
    if (shutdownPromise) return shutdownPromise;

    shutdownPromise = Promise.resolve()
      .then(() =>
        Promise.allSettled([
          stopHealthMonitor(),
          stopMetricsMonitor(),
          stopSystemdEventMonitor(),
          stopPeerMonitor(),
        ]),
      )
      .then(async (results) => {
        await Promise.all(
          [server, webhookServer]
            .filter(Boolean)
            .filter((item) =>
              isListening ? isListening(item) : !item.server || item.server.listening,
            )
            .map((item) => closeServer(item)),
        );
        const failedStop = results.find((result) => result.status === "rejected");
        if (failedStop) throw failedStop.reason;
      })
      .catch((error) => {
        shutdownPromise = undefined;
        throw error;
      })
      .then(() => {
        stopped = true;
        log.info("Web application stopped");
      });

    return shutdownPromise;
  };
}

async function closeServer(server) {
  try {
    await server.close();
  } catch (error) {
    if (server.server?.listening || !server.server) throw error;
  }
}
