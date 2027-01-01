import audit from "../audit.mjs";
import { randomUUID } from "node:crypto";
import createWarning from "../warning.mjs";
import createSystemdAlert from "../notifications/systemd-alert.mjs";
import selectHealthUnits from "./health-units.mjs";

export default function createApplicationNotifications(configuration, dependencies, log) {
  const healthUnits = selectHealthUnits(configuration);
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
  const incidents = new Map();
  const warn = createWarning((message) => log.warn(message));

  function report(event, source) {
    const { name } = event;
    const previous = incidents.get(name);
    const recovered =
      ["restarted", "recovered"].includes(event.event) &&
      event.status !== "unhealthy" &&
      event.status !== "unknown";
    const result = recovered ? "recovered" : event.event === "stopped" ? "stopped" : "failed";
    if (previous?.result === result || (previous?.result === "failed" && result === "stopped"))
      return;
    const operationId = previous?.operationId ?? event.operationId ?? randomUUID();
    if (recovered) incidents.delete(name);
    else incidents.set(name, { result, operationId });
    audit("systemd", "health", name, result, { operationId });
    const state = event.state ?? event.detail;
    const safeState = [
      "active",
      "active (running)",
      "inactive",
      "failed",
      "Unit is not active",
      "systemctl is unavailable",
    ].includes(state)
      ? state
      : "Unknown";
    void sendSystemdAlert({
      name,
      operationId,
      checkedAt: event.checkedAt,
      event: recovered ? event.event : result,
      state: safeState,
    }).catch(() => warn(`Discord notification failed for ${source} ${name}`));
  }
  return {
    healthUnits,
    notify,
    sendSystemdAlert: (event) => report(event, "systemd event"),
    sendHealthAlert: (event) => report({ ...event, event: "failed" }, "health check"),
  };
}
