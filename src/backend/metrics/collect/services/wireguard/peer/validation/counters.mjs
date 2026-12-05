import parseWireGuardNumber from "../../number.mjs";

export default function areValidWireGuardPeerCounters(values) {
  return (
    parseWireGuardNumber(values[4]) !== null &&
    parseWireGuardNumber(values[5]) !== null &&
    parseWireGuardNumber(values[6]) !== null &&
    (values[7] === "off" || parseWireGuardNumber(values[7]) !== null)
  );
}
