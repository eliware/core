import matchJournalUnit from "./journal/unit.mjs";
import classifyJournalMessage from "./journal/classification.mjs";

export default function parseJournalEvent(source, units, now = () => new Date()) {
  let entry;
  try {
    entry = JSON.parse(source);
  } catch {
    return null;
  }
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
  const message = typeof entry.MESSAGE === "string" ? entry.MESSAGE : "";
  const unit = matchJournalUnit(entry, message, units);
  if (!unit) return null;
  const event = classifyJournalMessage(message);
  if (!event) return null;
  const timestamp = Number(entry.__REALTIME_TIMESTAMP);
  const eventTime = Number.isFinite(timestamp) ? new Date(timestamp / 1000) : now();
  return {
    name: unit,
    event,
    checkedAt: Number.isNaN(eventTime.getTime()) ? now().toISOString() : eventTime.toISOString(),
    message,
  };
}
