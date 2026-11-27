import collectDnsZoneRecords from "./zone/records.mjs";

export default async function collectDnsZones(metric, dependencies = {}) {
  if (!metric.path) throw new Error("DNS zone directory is not configured.");
  return collectDnsZoneRecords(metric.path, dependencies);
}
