import parseJournalEvent from "../journal-event.mjs";

export default function createSystemdEventTransitions(units, now = () => new Date()) {
  const states = new Map(units.map((unit) => [unit, { stopped: false, failed: false }]));
  return function transitionJournalLine(line) {
    const parsed = parseJournalEvent(line, units, now);
    if (!parsed) return null;
    const state = states.get(parsed.name);
    if (parsed.event === "failed") {
      if (state.failed) return null;
      state.failed = true;
      state.stopped = true;
      return parsed;
    }
    if (parsed.event === "stopped") {
      if (state.stopped && !state.failed) return null;
      state.stopped = true;
      state.failed = false;
      return parsed;
    }
    const restarted = state.stopped || state.failed;
    state.stopped = false;
    state.failed = false;
    if (!restarted) return null;
    return { ...parsed, event: "restarted" };
  };
}
