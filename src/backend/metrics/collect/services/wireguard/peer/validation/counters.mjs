import parseWireGuardNumber from "../../number.mjs";
import parseWireGuardPeerCounter from "../counter.mjs";

export default function areValidWireGuardPeerCounters(values) {
  return (
    parseWireGuardNumber(values[4]) !== null &&
    parseWireGuardPeerCounter(values[5]) !== null &&
    parseWireGuardPeerCounter(values[6]) !== null &&
    (values[7] === "off" || parseWireGuardNumber(values[7]) !== null)
  );
}
