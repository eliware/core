import { isIP } from "node:net";

export default function parseWireguardPolicy(value) {
  if (!value) return null;
  const policy = JSON.parse(value);
  const dynamic = policy?.endpointMode === "dynamic";
  const fixed = policy?.endpointMode === undefined || policy.endpointMode === "fixed";
  if (
    !policy ||
    (!dynamic && !fixed) ||
    typeof policy.interface !== "string" ||
    !/^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,14}$/u.test(policy.interface) ||
    !/^[a-zA-Z0-9_.-]{1,64}$/u.test(policy.group ?? "") ||
    !/^[A-Za-z0-9+/]{43}=$/u.test(policy.peerPublicKey ?? "") ||
    !isIP(policy.virtualAddress ?? "") ||
    (dynamic && Object.hasOwn(policy, "allowedAddresses")) ||
    (fixed &&
      (!Array.isArray(policy.allowedAddresses) ||
        !policy.allowedAddresses.length ||
        !policy.allowedAddresses.every(
          (address) => typeof address === "string" && isIP(address),
        ))) ||
    !Number.isInteger(policy.maxAgeMs) ||
    policy.maxAgeMs < 5000 ||
    policy.maxAgeMs > 900000
  )
    throw new Error("Invalid Core WireGuard policy.");
  return {
    interface: policy.interface,
    group: policy.group,
    peerPublicKey: policy.peerPublicKey,
    virtualAddress: policy.virtualAddress,
    ...(dynamic ? { endpointMode: "dynamic" } : { allowedAddresses: policy.allowedAddresses }),
    maxAgeMs: policy.maxAgeMs,
  };
}
