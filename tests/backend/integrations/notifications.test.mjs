import { expect, jest, test } from "@jest/globals";
import createApplicationNotifications from "../../../src/backend/integrations/notifications.mjs";
import register from "../../../src/backend/audit-output.mjs";
import monitor from "../../../src/backend/health-monitor.mjs";

test("selects unique health units and assembles Discord alerts", async () => {
  const sendDiscordNotification = jest.fn().mockResolvedValue(undefined);
  const configuration = {
    catalog: {
      components: [
        { id: "dns", name: "DNS", health: { unit: "named.service" } },
        { id: "dns2", name: "DNS secondary", health: { unit: "named.service" } },
      ],
    },
    healthUnits: ["core.service"],
    discordWebhookUrl: "https://discord.example/webhook",
    tcpEndpoint: 9300,
  };
  const notifications = createApplicationNotifications(
    configuration,
    { sendDiscordNotification },
    { warn: jest.fn() },
  );
  await notifications.notify("Deployment started");
  await notifications.notify({ title: "Deployment complete" });
  await notifications.sendHealthAlert({ name: "named.service", detail: "inactive" });
  expect(sendDiscordNotification).toHaveBeenNthCalledWith(1, {
    webhookUrl: configuration.discordWebhookUrl,
    message: "Deployment started",
  });
  expect(sendDiscordNotification).toHaveBeenNthCalledWith(2, {
    webhookUrl: configuration.discordWebhookUrl,
    title: "Deployment complete",
  });
  expect(sendDiscordNotification).toHaveBeenLastCalledWith(
    expect.objectContaining({
      webhookUrl: configuration.discordWebhookUrl,
      title: "❌ Core component failure",
      url: "http://127.0.0.1:9300/",
    }),
  );
});

test("reports partial recovery even if Discord never responds", async () => {
  const lines = [];
  const stop = register((line) => lines.push(JSON.parse(line)));
  try {
    const sendDiscordNotification = jest.fn(() => new Promise(() => {}));
    const alerts = createApplicationNotifications(
      { healthUnits: ["a.service", "b.service"] },
      { sendDiscordNotification },
      { warn: jest.fn() },
    );
    const down = new Set();
    const health = monitor({
      units: alerts.healthUnits,
      checkUnit: async (name) => {
        if (down.has(name)) throw new Error("synthetic-secret");
      },
      onUnhealthy: alerts.sendHealthAlert,
      onSystemdEvent: alerts.sendSystemdAlert,
    });
    await health.check();
    down.add("a.service").add("b.service");
    await health.check();
    await health.check();
    alerts.sendSystemdAlert({ name: "a.service", event: "failed", state: "synthetic-secret" });
    down.delete("a.service");
    expect((await health.check()).status).toBe("unhealthy");
    expect(lines.map((row) => row.result)).toEqual(["failed", "failed", "recovered"]);
    expect(new Set(lines.map((row) => row.operationId)).size).toBe(1);
    expect(sendDiscordNotification).toHaveBeenCalledTimes(3);
    expect(JSON.stringify([lines, sendDiscordNotification.mock.calls])).not.toContain(
      "synthetic-secret",
    );
  } finally {
    stop();
  }
});
