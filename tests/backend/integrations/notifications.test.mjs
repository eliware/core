import { expect, jest, test } from "@jest/globals";
import createApplicationNotifications from "../../../src/backend/integrations/notifications.mjs";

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
  expect(notifications.healthUnits).toEqual(["named.service", "core.service"]);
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
