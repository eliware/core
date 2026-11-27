import createApplicationIntegrations from "./main-integrations.mjs";
import createReadinessState from "./readiness-state.mjs";

export default async function startWebApplication(dependencies) {
  const {
    tcpEndpoint,
    dashboardUrl,
    webhookEndpoint,
    logLevel,
    repositoryPath,
    githubWebhookSecret,
    discordWebhookUrl,
    githubBranch,
    healthUnits,
    catalog,
    snowflake,
    routerName,
    peerUrl,
    peerToken,
    peerPollIntervalMs,
  } = dependencies.loadConfig();
  const log = dependencies.createLogger({ level: logLevel });
  const { healthMonitor, metricsMonitor, systemdEventMonitor, deployment, peerMonitor } =
    createApplicationIntegrations(
      {
        repositoryPath,
        tcpEndpoint,
        dashboardUrl,
        githubWebhookSecret,
        discordWebhookUrl,
        githubBranch,
        healthUnits,
        catalog,
        snowflake,
        routerName,
        peerUrl,
        peerToken,
        peerPollIntervalMs,
      },
      dependencies,
      log,
    );
  const readiness = createReadinessState();
  dependencies.registerHandlers({ log });
  const server = dependencies.createServer();
  const webhookServer = dependencies.createServer();
  const openServers = new Set();
  dependencies.registerWebRoutes(server, {
    publicRoot: dependencies.resolve("public"),
    buildRoot: dependencies.resolve("dist"),
  });
  dependencies.registerWebhookRoutes(webhookServer, {
    secret: githubWebhookSecret,
    branch: githubBranch,
    enabled: Boolean(repositoryPath && githubWebhookSecret),
    deployment,
  });
  dependencies.registerStatusRoutes(server, {
    getHealthStatus: healthMonitor.getStatus,
    getMetricsStatus: metricsMonitor.getStatus,
    getDeploymentStatus: deployment.getStatus,
    getRouterStatus: peerMonitor.getRouters,
    getPeerSnapshot: peerMonitor.getPeerSnapshot,
    isPeerConfigured: peerMonitor.isConfigured,
    matchesPeerToken: peerMonitor.matchesToken,
    routerName,
    isReady: readiness.isReady,
  });
  const shutdownHook = dependencies.createShutdownHook({
    server,
    webhookServer,
    log,
    stopHealthMonitor: healthMonitor.stop,
    stopMetricsMonitor: metricsMonitor.stop,
    stopSystemdEventMonitor: systemdEventMonitor.stop,
    stopPeerMonitor: peerMonitor.stop,
    isListening: (item) => openServers.has(item),
  });
  const stopApplication = async () => {
    readiness.markNotReady();
    return shutdownHook();
  };
  dependencies.registerSignals({ log, shutdownHook: stopApplication });
  try {
    openServers.add(server);
    await server.listen({ port: tcpEndpoint, host: "127.0.0.1" });
    openServers.add(webhookServer);
    await webhookServer.listen({ port: webhookEndpoint, host: "127.0.0.1" });
    healthMonitor.start();
    metricsMonitor.start();
    systemdEventMonitor.start();
    peerMonitor.start();
    readiness.markReady();
  } catch (error) {
    await shutdownHook();
    throw error;
  }
  log.info(`Dashboard accepts connections on TCP endpoint ${tcpEndpoint}`);
  log.info(`Webhook listener accepts connections on TCP endpoint ${webhookEndpoint}`);
  return server;
}
