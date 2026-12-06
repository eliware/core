import transformKeaDocument from "./kea/document.mjs";
import sortKeaPeers from "./kea/peers.mjs";
import normalizeKeaIdentity from "./kea/identity.mjs";

export default function normalizeKea(path, text) {
  if (path !== "etc/kea/kea-dhcp4.conf") return text;
  try {
    return transformKeaDocument(text, (config) => {
      const ha = config.Dhcp4["hooks-libraries"].find(
        (item) => item.parameters?.["high-availability"],
      ).parameters["high-availability"][0];
      ha.peers = sortKeaPeers(ha.peers);
      normalizeKeaIdentity(ha);
    });
  } catch {
    return text;
  }
}
