export default function shouldNotifyHealthEvent(event, previous) {
  return (
    (["failed", "stopped"].includes(event.event) && previous.status !== "unhealthy") ||
    event.event === "restarted"
  );
}
