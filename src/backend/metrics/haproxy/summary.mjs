function number(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function sum(rows, key) {
  return rows.reduce((total, row) => total + number(row[key]), 0);
}

export default function summarizeHaproxyRows(rows) {
  const servers = rows.filter(({ svname }) => svname !== "FRONTEND" && svname !== "BACKEND");
  const backends = rows.filter(({ svname }) => svname === "BACKEND");
  return {
    totals: {
      backends: new Set(backends.map(({ pxname }) => pxname)).size,
      servers: servers.length,
      up: servers.filter(({ status }) => /\bUP\b/u.test(status ?? "")).length,
      down: servers.filter(({ status }) => /\bDOWN\b/u.test(status ?? "")).length,
      sessions: sum(backends, "scur"),
      sessionsTotal: sum(backends, "stot"),
      bytesIn: sum(backends, "bin"),
      bytesOut: sum(backends, "bout"),
      errors: sum(backends, "econ") + sum(backends, "eresp"),
    },
    backends: backends.map(({ pxname, status, scur, stot, bin, bout, econ, eresp }) => ({
      name: pxname,
      state: status,
      sessions: number(scur),
      sessionsTotal: number(stot),
      bytesIn: number(bin),
      bytesOut: number(bout),
      errors: number(econ) + number(eresp),
    })),
  };
}
