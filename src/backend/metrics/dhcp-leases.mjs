import countIscLeases from "./leases/isc.mjs";
import countDnsmasqLeases from "./leases/dnsmasq.mjs";
import summarizeKeaLeases from "./leases/kea/csv.mjs";

export default function summarizeLeases(source, format, now = Date.now()) {
  if (format === "kea-csv") {
    const { activeLeases, subnets } = summarizeKeaLeases(source, now);
    return { totals: { activeLeases }, subnets };
  }
  const activeLeases =
    format === "isc" ? countIscLeases(source, now) : countDnsmasqLeases(source, now);
  return { totals: { activeLeases } };
}
