import { isIP } from "node:net";

export default function validateWireGuardObservation(
  observation,
  { peerPublicKey, group, allowedAddresses, localRole, lastObservedAt, now, maxAgeMs },
) {
  if (!observation || typeof observation !== "object" || Array.isArray(observation)) return null;
  const { address, port, peerIdentity, role, observedAt, handshakeAt } = observation;
  if (
    peerIdentity !== peerPublicKey ||
    !peerPublicKey ||
    observation.group !== group ||
    !group ||
    localRole !== "BACKUP" ||
    role !== "MASTER" ||
    typeof address !== "string" ||
    !isIP(address) ||
    (Array.isArray(allowedAddresses) && !allowedAddresses.includes(address)) ||
    (!Array.isArray(allowedAddresses) && allowedAddresses !== undefined) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  )
    return null;
  const observed = Date.parse(observedAt);
  const handshake = Date.parse(handshakeAt);
  const previous = lastObservedAt ? Date.parse(lastObservedAt) : -Infinity;
  if (
    !Number.isFinite(now) ||
    !Number.isFinite(maxAgeMs) ||
    maxAgeMs <= 0 ||
    !Number.isFinite(observed) ||
    !Number.isFinite(handshake) ||
    Number.isNaN(previous) ||
    observed <= previous ||
    observed > now ||
    handshake > observed ||
    now - observed > maxAgeMs ||
    now - handshake > maxAgeMs
  )
    return null;
  return { address, port, peerIdentity, group, role, observedAt, handshakeAt };
}
