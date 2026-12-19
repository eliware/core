import createSystemdEventHandler from "./systemd/event/state.mjs";
import createApplicationNotifications from "./integrations/notifications.mjs";
import createLocalStatusSnapshot from "./integrations/local-status.mjs";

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
  const deployment = dependencies.createDeploymentManager({
    repositoryPath: configuration.repositoryPath,
    branch: configuration.githubBranch,
    snowflake: configuration.snowflake,
    dashboardPort: configuration.tcpEndpoint,
    notify,
  });
  const peerMonitor = dependencies.createPeerMonitor({
    routerName: configuration.routerName,
    peerUrl: configuration.peerUrl,
    peerToken: configuration.peerToken,
    pollIntervalMs: configuration.peerPollIntervalMs,
    wireguardPolicy: configuration.wireguardPolicy,
    getLocalStatus: createLocalStatusSnapshot(healthMonitor, metricsMonitor, deployment),
  });
  const systemdEventMonitor = dependencies.createSystemdEventMonitor({
    units: healthUnits,
    log,
    onEvent: createSystemdEventHandler({
      readUnitState: dependencies.readSystemdUnitState,
      recordEvent: healthMonitor.recordEvent,
    }),
  });
  return { healthMonitor, metricsMonitor, systemdEventMonitor, deployment, peerMonitor };
}
