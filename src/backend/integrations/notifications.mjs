import createSystemdAlert from "../notifications/systemd-alert.mjs";

export default function createApplicationNotifications(configuration, dependencies, log) {
  const catalogHealthUnits =
    configuration.catalog?.components.map(({ health }) => health.unit) ?? [];
  const healthUnits = [...new Set([...catalogHealthUnits, ...(configuration.healthUnits ?? [])])];
  const notify = (notification) =>
    dependencies.sendDiscordNotification({
      webhookUrl: configuration.discordWebhookUrl,
      ...(typeof notification === "string" ? { message: notification } : notification),
    });
  const dashboardUrl =
    configuration.dashboardUrl ?? `http://127.0.0.1:${configuration.tcpEndpoint}/`;
  const sendSystemdAlert = createSystemdAlert({
    notify,
    components: configuration.catalog?.components ?? [],
    dashboardUrl,
  });
  return {
    healthUnits,
    notify,
    sendSystemdAlert: (event) =>
      sendSystemdAlert(event).catch(() =>
        log.warn(`Discord notification failed for systemd event ${event.name}`),
      ),
    sendHealthAlert: (event) =>
      sendSystemdAlert({
        ...event,
        event: "failed",
        status: "unhealthy",
        state: event.detail ?? "inactive",
      }).catch(() => log.warn(`Discord notification failed for health check ${event.name}`)),
  };
}
