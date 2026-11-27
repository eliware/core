import escapeMarkdown from "./escape.mjs";

export default function createNotificationAuthor(actor, repository) {
  return actor ? { name: escapeMarkdown(actor), url: repository?.url } : undefined;
}
