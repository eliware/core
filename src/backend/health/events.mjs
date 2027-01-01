import shouldNotifyHealthEvent from "./notification-policy.mjs";

function createUnitEventUpdate(checks, event) {
  const index = checks.findIndex(({ name }) => name === event.name);
  if (index < 0) return undefined;
  const previous = checks[index];
  const status =
    event.status === "unknown" && previous.status === "unhealthy" ? previous.status : event.status;
  const result = {
    ...previous,
    status,
    event: event.event,
    checkedAt: event.checkedAt,
    state: event.state,
    detail: event.detail,
  };
  const shouldNotify = shouldNotifyHealthEvent(event, previous);
  return {
    result,
    checks: checks.map((item, itemIndex) => (itemIndex === index ? result : item)),
    shouldNotify,
  };
}

export default function createHealthEvents({
  getChecks,
  setChecks,
  getActiveCheck,
  isStopped,
  notify,
}) {
  return async function recordEvent(event) {
    const activeCheck = getActiveCheck();
    if (activeCheck) await activeCheck;
    const update = createUnitEventUpdate(getChecks(), event);
    if (!update) return undefined;
    setChecks(update.checks);
    if (update.shouldNotify && !isStopped()) {
      try {
        await notify({ ...event, result: update.result });
      } catch {
        // Notification failures do not change health results or stop future checks.
      }
    }
    return update.result;
  };
}
