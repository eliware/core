export default function normalizeSourceAddress(text) {
  return text.replace(/^\s*unicast_src_ip\s+\S+$/gmu, "    unicast_src_ip <local-address>");
}
