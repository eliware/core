import isValidWireGuardPeerIdentity from "../identity.mjs";
import isValidWireGuardPeerEndpoint from "../endpoint.mjs";
import isValidWireGuardAllowedIPs from "../allowed-ips.mjs";
import areValidWireGuardPeerCounters from "../counters.mjs";

export default function isValidWireGuardPeerRow(interfaceName, values) {
  return (
    isValidWireGuardPeerIdentity(interfaceName, values) &&
    isValidWireGuardPeerEndpoint(values[2]) &&
    isValidWireGuardAllowedIPs(values[3]) &&
    areValidWireGuardPeerCounters(values)
  );
}
