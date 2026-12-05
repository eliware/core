import isValidWireGuardInterfaceIdentity from "./identity.mjs";
import isValidWireGuardListenPort from "./listen-port.mjs";
import isValidWireGuardMark from "./mark.mjs";

export default function isValidWireGuardInterfaceRow(name, values) {
  return (
    isValidWireGuardInterfaceIdentity(name, values[0], values[1]) &&
    isValidWireGuardListenPort(values[2]) &&
    isValidWireGuardMark(values[3])
  );
}
