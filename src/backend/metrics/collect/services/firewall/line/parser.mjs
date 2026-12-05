import parseFirewallTableMarker from "./table.mjs";
import parseFirewallEntryLine from "./entry.mjs";

export default function parseFirewallTableLine(line, table) {
  const marker = parseFirewallTableMarker(line);
  if (marker) return { table: marker };
  const entry = parseFirewallEntryLine(line, table);
  return entry ? { table, ...entry } : { table };
}
