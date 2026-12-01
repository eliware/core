export default function parseFirewallTableMarker(line) {
  return line.startsWith("*") && line.length > 1 ? line.slice(1) : null;
}
