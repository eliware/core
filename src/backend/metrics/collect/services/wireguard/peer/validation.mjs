import isValidWireGuardPeerIdentity from "./validation/identity.mjs";
import isValidWireGuardPeerEndpoint from "./validation/endpoint.mjs";
import isValidWireGuardAllowedIPs from "./validation/allowed-ips.mjs";
import areValidWireGuardPeerCounters from "./validation/counters.mjs";

export default function isValidWireGuardPeerRow(interfaceName, values) {
  return (
    isValidWireGuardPeerIdentity(interfaceName, values) &&
    isValidWireGuardPeerEndpoint(values[2]) &&
    isValidWireGuardAllowedIPs(values[3]) &&
    areValidWireGuardPeerCounters(values)
  );
}
