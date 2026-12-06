import normalizeRouterId from "./keepalived/router-id.mjs";
import normalizeRole from "./keepalived/role.mjs";
import normalizePriority from "./keepalived/priority.mjs";
import normalizeSourceAddress from "./keepalived/source-address.mjs";
import normalizePeerBlock from "./keepalived/peer-block.mjs";

export default function normalizeKeepalived(path, text) {
  if (path !== "etc/keepalived/keepalived.conf") return text;
  let normalized = normalizeRouterId(text);
  normalized = normalizeRole(normalized);
  normalized = normalizePriority(normalized);
  normalized = normalizeSourceAddress(normalized);
  return normalizePeerBlock(normalized);
}
