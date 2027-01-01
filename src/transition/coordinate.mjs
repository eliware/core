import replicate from "./replicate.mjs";
import edge from "./edge.mjs";
export default async function coordinate({
  io,
  command,
  group,
  record,
  prior,
  cause,
  event,
  stamp,
  id,
  base,
  path,
  now,
  wan,
  repair,
  check,
  uid,
}) {
  const observe = () => {
    const devices = JSON.parse(command("/usr/sbin/ip", "-j", "address", "show"));
    const found = group.bindings.filter(([device, address]) => {
      const link = devices.find((entry) => entry.ifname === device);
      return link?.flags.includes("UP") && link.addr_info.some((info) => info.local === address);
    }).length;
    return found === group.bindings.length ? "active" : found ? "partial" : "standby";
  };
  const owns = () => {
    try {
      return (
        observe() === "active" &&
        command("/usr/bin/systemctl", "is-active", "keepalived.service") === "active"
      );
    } catch {
      return false;
    }
  };
  if (prior.state === "initializing") record("state", "initializing");
  const observed = observe();
  if (
    (cause === "master" && observed !== "active") ||
    (["backup", "fault", "stop"].includes(cause) && observed === "active")
  ) {
    record("event", "conflict");
    return 0;
  }
  const hold = cause === "maintenance" || (prior.hold && cause !== "resume");
  if (hold && observed !== "standby") throw new Error();
  const target = hold
    ? "maintenance"
    : observed === "partial"
      ? "degraded"
      : cause === "fault" || cause === "stop"
        ? "fault"
        : observed;
  const active = target === "active";
  if (active && !owns()) throw new Error();
  const changed = prior.active !== active || prior.pending || prior.retry;
  let retry = false;
  let replication = prior.replication;
  let failed = observed === "partial";
  const save = (state, pending) => {
    const data = {
      version: 1,
      id,
      stamp,
      hold: Boolean(hold),
      state,
      pending,
      active,
      retry,
      replication,
      cause,
      timestamp: now(),
    };
    const temp = base + "-" + id + ".tmp";
    io.writeFileSync(temp, JSON.stringify(data), { flag: "wx", mode: 0o600 });
    io.renameSync(temp, path);
    record("state", state);
  };
  if (event && cause !== "address" && !changed && prior.state === target) {
    save(target, false);
    record("event", "duplicate");
    return 0;
  }
  const step = (action, apply) => {
    try {
      apply();
      record(action, "verified");
    } catch {
      failed = true;
      if (action === "conntrack") retry = replication.transfer === "incomplete";
      record(action, "failed");
    }
  };
  save(active ? "promoting" : "demoting", true);
  const apply = (promote, transfer) => {
    edge(group.route, promote, { command, step, owns });
    const previous = replication;
    replication = { ready: false };
    step("conntrack", () =>
      replicate({
        active: promote,
        changed: transfer,
        io,
        command,
        owns,
        now,
        previous,
        metrics: replication,
      }),
    );
  };

  if (group.route) apply(active, changed);
  if (active && group.bindings.some(([device]) => device === group.wan)) {
    try {
      const config = wan(io);
      if (config.device !== group.wan || !owns()) throw new Error();
      const result = await repair(["repair"], {
        run: (file, params) => ({ stdout: command(file, ...params) }),
        write: () => {},
        load: () => config,
        check,
        uid,
      });
      if (result !== 0) throw new Error();
      record("default-route", "verified");
    } catch {
      failed = true;
      record("default-route", "failed");
    }
  }
  if (!active && observe() !== observed) failed = true;
  if (active && !owns()) {
    failed = true;
    if (group.route) apply(false, true);
  }
  if (group.route) record("replication", replication);
  save(failed ? "degraded" : target, false);
  return failed ? 1 : 0;
}
