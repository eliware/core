export default function classifyJournalMessage(message) {
  if (
    /(?:Failed to start|Main process exited|Failed with result|Scheduled restart job)/iu.test(
      message,
    )
  )
    return "failed";
  if (/^(?:Stopping|Stopped)\b/iu.test(message)) return "stopped";
  if (/^(?:Starting|Started)\b/iu.test(message)) return "started";
  return null;
}
