import { beforeEach, expect, jest, test } from "@jest/globals";

const sendMessage = jest.fn();
jest.unstable_mockModule("@eliware/discord-webhook", () => ({ sendMessage }));
const { default: sendDiscordNotification } = await import("../../src/backend/discord-notifier.mjs");

beforeEach(() => sendMessage.mockReset());

test("sends a rich Discord embed", async () => {
  sendMessage.mockResolvedValue({ ok: true });
  const now = () => new Date("2026-11-18T12:00:00.000Z");
  await expect(
    sendDiscordNotification({
      webhookUrl: "https://discord.com/webhook",
      title: "Deployment passed",
      message: "The router updated.",
      color: 0x00ff00,
      fields: [{ name: "Router", value: "core1", inline: true }],
      now,
    }),
  ).resolves.toBe(true);
  expect(sendMessage).toHaveBeenCalledWith({
    url: "https://discord.com/webhook",
    body: {
      embeds: [
        {
          title: "Deployment passed",
          description: "The router updated.",
          color: 0x00ff00,
          timestamp: now().toISOString(),
          fields: [{ name: "Router", value: "core1", inline: true }],
        },
      ],
      allowed_mentions: { parse: [] },
    },
    timeoutMs: 10_000,
  });
});

test("skips notifications when the webhook URL is absent", async () => {
  await expect(sendDiscordNotification({ message: "Update" })).resolves.toBe(false);
  expect(sendMessage).not.toHaveBeenCalled();
});

test("propagates Discord webhook errors", async () => {
  sendMessage.mockRejectedValue(new Error("Discord notification failed with HTTP 500."));
  await expect(
    sendDiscordNotification({
      webhookUrl: "https://discord.com/webhook",
      message: "Update",
    }),
  ).rejects.toThrow("HTTP 500");
});

test("uses default embed values and limits Discord fields", async () => {
  jest.useFakeTimers({ now: new Date("2026-11-18T12:00:00.000Z") });
  const fields = Array.from({ length: 26 }, (_, index) => ({
    name: `Field ${index}`,
    value: "x".repeat(1100),
  }));
  await sendDiscordNotification({
    webhookUrl: "https://discord.com/webhook",
    message: "Deployment complete",
    fields,
  });
  const body = sendMessage.mock.calls[0][0].body;
  expect(body.embeds[0].title).toBe("Core router update");
  expect(body.embeds[0].color).toBe(0x2563eb);
  expect(body.embeds[0].fields).toHaveLength(25);
  expect(body.embeds[0].fields[0]).toEqual({
    name: "Field 0",
    value: "x".repeat(1024),
    inline: false,
  });
  expect(body.embeds[0].timestamp).toBe("2026-11-18T12:00:00.000Z");
  jest.useRealTimers();
});
