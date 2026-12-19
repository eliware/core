import collectWireGuardDumpEntries from "./dump-entries.mjs";
import collectWireGuardInterfaces from "./interface/collector.mjs";
import collectWireGuardPeers from "./peer-collector.mjs";
import summarizeWireGuardCollections from "./summary.mjs";

export default function parseWireGuardDump(output) {
  const entries = collectWireGuardDumpEntries(output);
  const interfaces = collectWireGuardInterfaces(entries);
  const peers = collectWireGuardPeers(entries);
  return summarizeWireGuardCollections(interfaces, peers);
}
