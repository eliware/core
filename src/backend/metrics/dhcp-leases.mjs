import summarizeLeases from "./leases/summary.mjs";

export default function summarizeDhcpLeases(source, format, now = Date.now()) {
  return summarizeLeases(source, format, now);
}
