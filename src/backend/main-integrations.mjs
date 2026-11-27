import createSystemdEventHandler from "./systemd/event/state.mjs";
import createApplicationNotifications from "./integrations/notifications.mjs";

export default function createApplicationIntegrations(configuration, dependencies, log) {
  const { healthUnits, notify, sendSystemdAlert, sendHealthAlert } = createApplicationNotifications(
    configuration,
    dependencies,
    log,
  );
  const healthMonitor = dependencies.createHealthMonitor({
    units: healthUnits,
    onUnhealthy: sendHealthAlert,
    onSystemdEvent: sendSystemdAlert,
  });
  const metricsMonitor = dependencies.createMetricsMonitor({ catalog: configuration.catalog });
  const peerMonitor = dependencies.createPeerMonitor({
    routerName: configuration.routerName,
    peerUrl: configuration.peerUrl,
    peerToken: configuration.peerToken,
    pollIntervalMs: configuration.peerPollIntervalMs,
    getLocalStatus: () => ({
      health: healthMonitor.getStatus(),
      metrics: metricsMonitor.getStatus(),
      deployment: deployment.getStatus(),
    }),
  });
  const systemdEventMonitor = dependencies.createSystemdEventMonitor({
    units: healthUnits,
    log,
    onEvent: createSystemdEventHandler({
      readUnitState: dependencies.readSystemdUnitState,
      recordEvent: healthMonitor.recordEvent,
    }),
  });
  const deployment = dependencies.createDeploymentManager({
    repositoryPath: configuration.repositoryPath,
    branch: configuration.githubBranch,
    snowflake: configuration.snowflake,
    dashboardPort: configuration.tcpEndpoint,
    notify,
  });
  return { healthMonitor, metricsMonitor, systemdEventMonitor, deployment, peerMonitor };
}
