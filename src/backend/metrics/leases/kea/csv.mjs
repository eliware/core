import parseKeaCsvRecords from "./csv/records.mjs";

export default function summarizeKeaLeases(source, now) {
  const rows = parseKeaCsvRecords(source);
  const subnets = new Map();
  let activeLeases = 0;
  for (const lease of rows) {
    const expiry = Number(lease.expire);
    if (!lease.address || !Number.isFinite(expiry) || expiry * 1000 <= now || lease.state !== "0")
      continue;
    activeLeases += 1;
    const subnetId = lease.subnet_id || "Unknown subnet";
    subnets.set(subnetId, (subnets.get(subnetId) ?? 0) + 1);
  }
  return {
    activeLeases,
    subnets: [...subnets].map(([subnetId, count]) => ({ subnetId, activeLeases: count })),
  };
}
