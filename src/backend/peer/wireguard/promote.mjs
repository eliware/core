import collectVrrp from "../../metrics/collect/vrrp.mjs";
import getWireguardRole from "./role.mjs";
import createWireguardCache from "./cache.mjs";
import validateObservation from "./observation.mjs";

export default async function applyWireguardEndpoint({
  policy,
  directory,
  run,
  now = Date.now,
  readCache = createWireguardCache().read,
  readVrrp = collectVrrp,
}) {
  if (!policy) return "disabled";
  const cached = await readCache(directory);
  const observation = validateObservation(cached, { ...policy, localRole: "BACKUP", now: now() });
  if (!observation) return "no fresh endpoint";
  const vrrp = await readVrrp({}, { run, timeoutMs: 10000 });
  const snapshot = {
    metrics: {
      components: [
        { type: "vrrp", status: "healthy", checkedAt: new Date(now()).toISOString(), values: vrrp },
      ],
    },
  };
  if (getWireguardRole(snapshot, policy, now()) !== "MASTER") return "not master";
  const { stdout } = await run("wg", ["show", policy.interface, "latest-handshakes"], {
    timeout: 5000,
  });
  const peers = stdout
    .trim()
    .split(/\r?\n/u)
    .map((line) => line.split(/\s+/u))
    .filter(([key]) => key === policy.peerPublicKey);
  if (peers.length !== 1 || !/^\d+$/u.test(peers[0][1] ?? "")) return "peer unavailable";
  if (Number(peers[0][1]) * 1000 >= Date.parse(observation.handshakeAt))
    return "local handshake is current";
  const addresses = JSON.parse(
    (await run("ip", ["-j", "address", "show"], { timeout: 5000 })).stdout,
  );
  if (
    !addresses.some((link) =>
      link.addr_info?.some((entry) => entry.local === policy.virtualAddress),
    )
  )
    return "virtual address not owned";
  const address = observation.address.includes(":")
    ? `[${observation.address}]`
    : observation.address;
  await run(
    "wg",
    [
      "set",
      policy.interface,
      "peer",
      policy.peerPublicKey,
      "endpoint",
      `${address}:${observation.port}`,
    ],
    { timeout: 5000 },
  );
  return "endpoint applied";
}
