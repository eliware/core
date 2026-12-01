import { sendMessage } from "@eliware/discord-webhook";
import createDiscordPayload from "./discord/payload.mjs";

export default async function sendDiscordNotification({
  webhookUrl,
  message,
  title = "Core router update",
  color = 0x2563eb,
  fields = [],
  url,
  author,
  footer,
  timestamp,
  now = () => new Date(),
}) {
  if (!webhookUrl) return false;
  await sendMessage({
    url: webhookUrl,
    body: createDiscordPayload({
      message,
      title,
      color,
      fields,
      url,
      author,
      footer,
      timestamp,
      now,
    }),
    timeoutMs: 10_000,
  });
  return true;
}
