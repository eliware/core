export default function normalizeFrrIdentity(text) {
  return text
    .replace(/^hostname\s+\S+$/mu, "hostname <router>")
    .replace(/^router bgp\s+\d+$/gmu, "router bgp <local-as>")
    .replace(/^\s+bgp router-id\s+\S+$/gmu, " bgp router-id <local-address>");
}
