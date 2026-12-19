import parseWireguardPolicy from "../../peer/wireguard/policy.mjs";

export default function parsePeerRuntimeSettings(application) {
  const peerUrl = application.peerUrl;
  const peerToken = application.peerToken;
  if (peerUrl && !peerToken) throw new TypeError("CORE_PEER_TOKEN is required with CORE_PEER_URL.");
  if (peerToken && !peerUrl) throw new TypeError("CORE_PEER_URL is required with CORE_PEER_TOKEN.");
  const interval = Number(application.peerPollIntervalMs ?? 45_000);
  if (!Number.isInteger(interval) || interval < 5_000 || interval > 300_000)
    throw new TypeError("CORE_PEER_POLL_INTERVAL_MS must be an integer from 5000 through 300000.");
  return {
    routerName: application.routerName || "Core router",
    ...(peerToken ? { peerToken } : {}),
    peerPollIntervalMs: interval,
    ...(application.wireguardPolicy
      ? { wireguardPolicy: parseWireguardPolicy(application.wireguardPolicy) }
      : {}),
  };
}
