export default function validatePeer(values, fail) {
  const key = values.get("PublicKey") ?? "";
  if (!/^[A-Za-z0-9+/]{43}=$/u.test(key) || Buffer.from(key, "base64").length !== 32)
    fail("each Peer needs a valid PublicKey");
  if (!values.has("AllowedIPs")) fail("each Peer needs AllowedIPs");
  const keepalive = values.get("PersistentKeepalive");
  if (keepalive !== undefined && (!/^\d+$/u.test(keepalive) || Number(keepalive) > 65535))
    fail("PersistentKeepalive must be between 0 and 65535");
}
