import collectWireGuardEntries from "./entries.mjs";

export default function collectWireGuardDumpEntries(output) {
  return collectWireGuardEntries(output.split(/\r?\n/u));
}
