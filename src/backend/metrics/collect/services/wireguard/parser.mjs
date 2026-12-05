import collectWireGuardDumpEntries from "./dump-entries.mjs";
import collectWireGuardInterfaces from "./interface/collector.mjs";
import collectWireGuardPeers from "./peer-collector.mjs";
import summarizeWireGuardCollections from "./summary.mjs";

export default function parseWireGuardDump(output, now = () => new Date()) {
  const entries = collectWireGuardDumpEntries(output);
  const interfaces = collectWireGuardInterfaces(entries);
  const peers = collectWireGuardPeers(entries, now().getTime());
  return summarizeWireGuardCollections(interfaces, peers);
}
