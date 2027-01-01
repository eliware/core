import createWarning from "./warning.mjs";
import { spawn as nodeSpawn } from "node:child_process";
import { createInterface } from "node:readline";
import createSystemdEventTransitions from "./systemd/event/transitions.mjs";
import createSystemdEventDelivery from "./systemd-event-monitor/delivery.mjs";

export default function createSystemdEventMonitor({
  units = [],
  onEvent = async () => {},
  spawn = nodeSpawn,
  log = { warn: () => {} },
  lineReader = createInterface,
  now = () => new Date(),
  setTimeoutFn = setTimeout,
  clearTimeoutFn = clearTimeout,
  restartDelayMs = 1000,
  shutdownTimeoutMs = 5000,
} = {}) {
  const warn = createWarning((message) => log.warn(message));
  const uniqueUnits = [...new Set(units)];
  const transitionJournalLine = createSystemdEventTransitions(uniqueUnits, now);
  const eventDelivery = createSystemdEventDelivery({ onEvent, log });
  const activeChildren = new Map();
  let child;
  let reader;
  let stopped = true;
  let restartTimer;

  function handleLine(line) {
    const event = transitionJournalLine(line);
    if (event) void eventDelivery.deliver(event);
  }

  function scheduleRestart(message, failedChild) {
    if (stopped || (failedChild && child !== failedChild)) return;
    warn(message);
    const active = child;
    child = undefined;
    reader?.close();
    reader = undefined;
    if (active && !active.killed) {
      try {
        active.kill("SIGTERM");
      } catch {}
    }
    restartTimer = setTimeoutFn(() => {
      restartTimer = undefined;
      if (!stopped) launchStream();
    }, restartDelayMs);
    restartTimer.unref?.();
  }

  function launchStream() {
    const args = ["--follow", "--output=json", "--no-pager", "--lines=0"];
    for (const unit of uniqueUnits) args.push("--unit", unit);
    try {
      const active = spawn("journalctl", args, { stdio: ["ignore", "pipe", "pipe"] });
      let resolveExit;
      const run = {
        exited: false,
        exit: new Promise((resolve) => {
          resolveExit = resolve;
        }),
      };
      activeChildren.set(active, run);
      child = active;
      reader = lineReader({ input: active.stdout, crlfDelay: Infinity });
      reader.on("line", handleLine);
      active.on("error", () => scheduleRestart("Systemd event stream is unavailable", active));
      active.on("close", () => {
        run.exited = true;
        resolveExit();
        activeChildren.delete(active);
        scheduleRestart("Systemd event stream stopped", active);
      });
    } catch {
      scheduleRestart("Systemd event stream could not start");
    }
  }

  function start() {
    if (!stopped || uniqueUnits.length === 0) return;
    stopped = false;
    launchStream();
  }

  async function stop() {
    if (!stopped) {
      stopped = true;
      if (restartTimer !== undefined) clearTimeoutFn(restartTimer);
      restartTimer = undefined;
      reader?.close();
      const activeRuns = [...activeChildren.entries()];
      child = undefined;
      reader = undefined;
      if (activeRuns.length > 0) {
        for (const [active] of activeRuns) {
          if (!active.killed) active.kill("SIGTERM");
        }
        let timeout;
        const timedOut = await Promise.race([
          Promise.all(activeRuns.map(([, run]) => run.exit)).then(() => false),
          new Promise((resolve) => {
            timeout = setTimeoutFn(() => resolve(true), shutdownTimeoutMs);
          }),
        ]);
        if (timeout !== undefined) clearTimeoutFn(timeout);
        if (timedOut && activeRuns.some(([, run]) => !run.exited)) {
          log.warn("Systemd event stream did not stop after SIGTERM");
          for (const [active, run] of activeRuns) {
            if (run.exited) continue;
            try {
              active.kill("SIGKILL");
            } catch {
              log.warn("Systemd event stream could not be force-stopped");
            }
          }
        }
      }
    }
    await eventDelivery.wait();
  }

  return { start, stop };
}
