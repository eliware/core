import parseHaproxyRows from "./haproxy/rows.mjs";
import summarizeHaproxyRows from "./haproxy/summary.mjs";

export default function parseHaproxyStats(csv) {
  return summarizeHaproxyRows(parseHaproxyRows(csv));
}
