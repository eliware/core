import envelope from "./envelope.mjs";

export default function guard(file, source) {
  if (file === "secrets/router.sops.json") return envelope(source);
  if (file === "config/peer-access.sops.json") {
    const { peerToken, sops, ...extra } = JSON.parse(source);
    if (Object.keys(extra).length) throw new Error("Unexpected peer data.");
    return envelope(JSON.stringify({ sops, data: peerToken }));
  }
  if (
    /^secrets\/|(?:^|\/)\.ssh(?:\/|$)|(?:^|\/)(?:\.env(?!\.example$).*|id_rsa|id_ed25519|identity\.txt|cli-access\.json|kea-api-password|.*\.(?:psk|key|age|sops\.json))$/iu.test(
      file,
    ) ||
    /cli\.[a-z][a-z0-9-]{0,62}\.[A-Za-z0-9_-]{43}|AGE-SECRET-KEY-(?:PQ1|1)[A-Z0-9]+|-----BEGIN [A-Z ]*PRIVATE KEY-----/u.test(
      source,
    ) ||
    /(?:^|[\s{,])(?:CORE_PEER_TOKEN|GITHUB_WEBHOOK_SECRET|DISCORD_WEBHOOK_URL|PrivateKey|PresharedKey)\s*=\s*["']?[a-z0-9+/_:.-]{8,}/iu.test(
      source,
    ) ||
    (!file.endsWith(".mjs") &&
      /(?:^|[{,])\s*["']?(?:PrivateKey|PresharedKey|CORE_PEER_TOKEN|GITHUB_WEBHOOK_SECRET|DISCORD_WEBHOOK_URL|password|secret|token)["']?\s*[:=]\s*["']?[a-z0-9+/_:.-]{8,}/imu.test(
        source,
      ))
  )
    throw new Error("The repository contains a restricted file or value.");
}
