export default function shouldNotifyHealthEvent(event, previous) {
  return (
    (event.event === "failed" && previous.event === "stopped") ||
    (["failed", "stopped"].includes(event.event) && previous.status !== "unhealthy") ||
    (event.event === "restarted" && previous.status !== "healthy")
  );
}
