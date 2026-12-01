export default function createLocalStatusSnapshot(healthMonitor, metricsMonitor, deployment) {
  return () => ({
    health: healthMonitor.getStatus(),
    metrics: metricsMonitor.getStatus(),
    deployment: deployment.getStatus(),
  });
}
