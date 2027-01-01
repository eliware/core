import createApplicationIntegrations from "./main-integrations.mjs";
import createReadinessState from "./readiness-state.mjs";
import registerApplicationShutdown from "./application-shutdown.mjs";
import createListenerBinding from "./listener-binding.mjs";
import createStartupConfiguration from "./startup/configuration.mjs";

export default async function startWebApplication(dependencies) {
  const configuration = createStartupConfiguration(dependencies.loadConfig());
  const log = dependencies.createLogger({ level: configuration.logLevel });
  const { healthMonitor, metricsMonitor, systemdEventMonitor, deployment, peerMonitor } =
    createApplicationIntegrations(configuration.integrations, dependencies, log);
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
    ...configuration.webhook,
    deployment,
  });
  dependencies.registerStatusRoutes(server, {
    repositoryPath: configuration.integrations.repositoryPath,
    webhookSecret: configuration.webhook.secret,
    catalog: configuration.integrations.catalog,
    getHealthStatus: healthMonitor.getStatus,
    getMetricsStatus: metricsMonitor.getStatus,
    getDeploymentStatus: deployment.getStatus,
    getRouterStatus: peerMonitor.getRouters,
    getPeerSnapshot: peerMonitor.getPeerSnapshot,
    isPeerConfigured: peerMonitor.isConfigured,
    matchesPeerToken: peerMonitor.matchesToken,
    routerName: configuration.routerName,
    isReady: readiness.isReady,
  });
  const shutdownHook = registerApplicationShutdown({
    dependencies,
    server,
    webhookServer,
    log,
    monitors: {
      health: healthMonitor,
      metrics: metricsMonitor,
      systemdEvent: systemdEventMonitor,
      peer: peerMonitor,
    },
    readiness,
    isListening: (item) => openServers.has(item),
  });
  try {
    openServers.add(server);
    await server.listen(createListenerBinding(configuration.tcpEndpoint));
    openServers.add(webhookServer);
    await webhookServer.listen(createListenerBinding(configuration.webhookEndpoint));
    healthMonitor.start();
    metricsMonitor.start();
    systemdEventMonitor.start();
    peerMonitor.start();
    readiness.markReady();
  } catch (error) {
    await shutdownHook();
    throw error;
  }
  log.info(`Dashboard accepts connections on TCP endpoint ${configuration.tcpEndpoint}`);
  log.info(`Webhook listener accepts connections on TCP endpoint ${configuration.webhookEndpoint}`);
  return server;
}
