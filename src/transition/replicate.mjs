const log = "/var/log/conntrackd.log";
function commit(io, run, metrics) {
  const fd = io.openSync(log, "r");
  try {
    const before = io.fstatSync(fd);
    run("-c");
    const after = io.fstatSync(fd);
    const size = after.size - before.size;
    if (size <= 0 || size > 65536) throw new Error();
    const data = Buffer.alloc(size);
    if (io.readSync(fd, data, 0, size, before.size) !== size) throw new Error();
    const text = data.toString();
    const entries = text.match(/Committed (\d+) new entries/gu);
    const duration = text.match(/commit has taken (\d+\.\d+) seconds/u);
    if (entries?.length !== 1 || !duration || /can't be committed|already in progress/iu.test(text))
      throw new Error();
    metrics.committed = Number(entries[0].split(" ")[1]);
    metrics.commitMs = Number(duration[1]) * 1000;
    if (metrics.committed < metrics.external) throw new Error();
  } finally {
    io.closeSync(fd);
  }
}
function values(text, pattern) {
  const matches = Array.from(text.matchAll(pattern), (match) => Number(match[1]));
  if (!matches.length) throw new Error();
  return matches;
}
function sum(numbers) {
  return numbers.reduce((a, b) => a + b, 0);
}

export default function replicate({ active, changed, command, io, owns, now, previous, metrics }) {
  const run = (...args) => {
    if (args[0] !== "-s" && owns() !== active) throw new Error();
    return command("/usr/sbin/conntrackd", "-C", "/etc/conntrackd/conntrackd.conf", ...args);
  };
  metrics.transfer = changed ? "incomplete" : "unchanged";
  command("/usr/bin/systemctl", "is-active", "conntrackd.service");
  const stats = run("-s");
  const [internal, external] = values(stats, /current active connections:\s*(\d+)/gu);
  if (external === undefined) throw new Error();
  Object.assign(metrics, { internal, external });
  if (changed) {
    if (active) {
      commit(io, run, metrics);
      run("-f");
      run("-R");
      run("-B");
      metrics.transfer = "committed";
    } else {
      run("-t");
      run("-n");
      metrics.transfer = "requested";
    }
  }
  const queues = run("-s", "queue");
  metrics.queueOverruns = sum(values(queues, /not enough space errors:\s*(\d+)/gu));
  metrics.cacheErrors = sum(values(stats, /failed:\s*(\d+)/gu));
  metrics.transportErrors = sum(values(stats, /(\d+)\s+Error (?:recv|send)/gu));
  metrics.lost = values(stats, /(\d+)\s+Lost msgs/gu)[0];
  metrics.malformed = values(stats, /(\d+)\s+Malformed msgs/gu)[0];
  metrics.received = values(stats, /(\d+)\s+Pckts recv/gu)[0];
  const read = (key) =>
    Number(io.readFileSync("/proc/sys/net/netfilter/nf_conntrack_" + key, "utf8"));
  metrics.count = read("count");
  metrics.limit = read("max");
  if (!(metrics.limit > 0 && metrics.count >= 0)) throw new Error();
  metrics.utilization = metrics.count / metrics.limit;
  const time = now();
  metrics.sampledAt = time;
  metrics.lastReceive =
    previous?.received === metrics.received
      ? previous.lastReceive
      : previous && metrics.received > previous.received
        ? previous.sampledAt
        : null;
  metrics.syncAgeMs = metrics.lastReceive === null ? null : time - metrics.lastReceive;
  metrics.ready =
    metrics.syncAgeMs !== null &&
    metrics.syncAgeMs >= 0 &&
    metrics.syncAgeMs <= 30000 &&
    metrics.utilization < 1 &&
    ["cacheErrors", "queueOverruns", "transportErrors", "lost", "malformed"].every(
      (key) => metrics[key] === previous[key],
    );
}
