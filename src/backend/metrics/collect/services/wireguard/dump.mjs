export default function parseWireGuardDumpEntries(output) {
  return output.split(/\r?\n/u);
}
