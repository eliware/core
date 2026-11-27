import collectWireGuardEntries from "./collector.mjs";

export default function parseWireGuardDump(output, now = () => new Date()) {
  const { interfaces, peers } = collectWireGuardEntries(output, now().getTime());
  return {
    totals: { interfaces: interfaces.length, peers: peers.length },
    interfaces,
    peers,
  };
}
