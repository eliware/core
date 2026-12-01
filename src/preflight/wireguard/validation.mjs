import { isIP } from "node:net";

const interfaceKeys = [
  "Address",
  "ListenPort",
  "PrivateKey",
  "DNS",
  "MTU",
  "Table",
  "PreUp",
  "PostUp",
  "PreDown",
  "PostDown",
  "SaveConfig",
];
const peerKeys = [
  "PublicKey",
  "PresharedKey",
  "AllowedIPs",
  "Endpoint",
  "PersistentKeepalive",
  "PreUp",
  "PostUp",
  "PreDown",
  "PostDown",
];
const repeatableKeys = ["Address", "AllowedIPs", "PreUp", "PostUp", "PreDown", "PostDown"];

export default function validateWireguardSections(sections) {
  const errors = [];
  const fail = (message) => errors.push(message);
  const interfaces = sections.filter(({ type }) => type === "interface");
  const peers = sections.filter(({ type }) => type === "peer");
  if (interfaces.length !== 1 || sections[0]?.type !== "interface")
    fail("exactly one Interface section must come first");
  if (peers.length === 0) fail("at least one Peer section is required");
  for (const section of sections) validateSection(section, fail);
  return errors;
}

function validateSection(section, fail) {
  const allowed = section.type === "interface" ? interfaceKeys : peerKeys;
  const values = new Map();
  for (const { key, value } of section.settings) {
    if (!allowed.includes(key)) fail(`unknown ${section.type} setting ${key}`);
    if (values.has(key) && !repeatableKeys.includes(key)) fail(`duplicate ${key} setting`);
    values.set(key, value);
    if (["Address", "AllowedIPs"].includes(key)) validateCidrs(key, value, fail);
  }
  if (section.type === "interface") validateInterface(values, fail);
  else validatePeer(values, fail);
}

function validateInterface(values, fail) {
  if (!values.has("Address")) fail("Interface Address is required");
  const port = Number(values.get("ListenPort"));
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    fail("Interface ListenPort must be between 1 and 65535");
}

function validatePeer(values, fail) {
  if (!validKey(values.get("PublicKey") ?? "")) fail("each Peer needs a valid PublicKey");
  if (!values.has("AllowedIPs")) fail("each Peer needs AllowedIPs");
  const keepalive = values.get("PersistentKeepalive");
  if (keepalive !== undefined && (!/^\d+$/u.test(keepalive) || Number(keepalive) > 65535))
    fail("PersistentKeepalive must be between 0 and 65535");
}

function validateCidrs(key, value, fail) {
  for (const cidr of value.split(",").map((item) => item.trim())) {
    const [ip, prefix, extra] = cidr.split("/");
    const version = isIP(ip);
    const bits = Number(prefix);
    if (
      extra ||
      !version ||
      !Number.isInteger(bits) ||
      bits < 0 ||
      bits > (version === 4 ? 32 : 128)
    )
      fail(`${key} contains an invalid network prefix`);
  }
}

function validKey(value) {
  return /^[A-Za-z0-9+/]{43}=$/u.test(value) && Buffer.from(value, "base64").length === 32;
}
