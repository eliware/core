export default function normalizeRouterId(text) {
  return text.replace(/^\s*router_id\s+\S+$/gmu, "    router_id <router>");
}
