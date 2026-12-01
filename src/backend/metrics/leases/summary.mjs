import countIscLeases from "./isc/count.mjs";
import countDnsmasqLeases from "./dnsmasq.mjs";
import summarizeKeaLeases from "./kea/csv.mjs";
import mapLeaseSummary from "./result.mjs";

export default function summarizeLeases(source, format, now = Date.now()) {
  if (format === "kea-csv") {
    return mapLeaseSummary(format, summarizeKeaLeases(source, now));
  }
  const activeLeases =
    format === "isc" ? countIscLeases(source, now) : countDnsmasqLeases(source, now);
  return mapLeaseSummary(format, { activeLeases });
}
