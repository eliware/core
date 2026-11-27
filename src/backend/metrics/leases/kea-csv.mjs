function parseRow(line) {
  return line
    .match(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/gu)
    .map((value) => value.replace(/,$/u, "").replace(/^"|"$/gu, "").replace(/""/gu, '"'));
}

export default function summarizeKeaLeases(source, now) {
  const rows = source.trim().split(/\r?\n/u);
  if (rows.length < 2) return { activeLeases: 0, subnets: [] };
  const headers = parseRow(rows[0]);
  const index = Object.fromEntries(headers.map((header, position) => [header, position]));
  const subnets = new Map();
  let activeLeases = 0;
  for (const line of rows.slice(1)) {
    const values = parseRow(line);
    const expiry = Number(values[index.expire]);
    if (
      !values[index.address] ||
      !Number.isFinite(expiry) ||
      expiry * 1000 <= now ||
      values[index.state] !== "0"
    )
      continue;
    activeLeases += 1;
    const subnetId = values[index.subnet_id] || "Unknown subnet";
    subnets.set(subnetId, (subnets.get(subnetId) ?? 0) + 1);
  }
  return {
    activeLeases,
    subnets: [...subnets].map(([subnetId, count]) => ({ subnetId, activeLeases: count })),
  };
}
