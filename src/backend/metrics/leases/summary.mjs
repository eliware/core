import countIscLeases from "./isc/count.mjs";
import countDnsmasqLeases from "./dnsmasq.mjs";
import summarizeKeaLeases from "./kea/csv.mjs";

export default function summarizeLeases(source, format, now = Date.now()) {
  if (format === "kea-csv") {
    const { activeLeases, subnets } = summarizeKeaLeases(source, now);
    return { totals: { activeLeases }, subnets };
  }
  const activeLeases =
    format === "isc" ? countIscLeases(source, now) : countDnsmasqLeases(source, now);
  return { totals: { activeLeases } };
}
