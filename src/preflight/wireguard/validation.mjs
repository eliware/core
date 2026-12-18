import validateCidrs from "./cidrs.mjs";
import validateInterface from "./interface.mjs";
import validatePeer from "./peer.mjs";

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
