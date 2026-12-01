export default function parseIpv4Octets(host) {
  return host.split(".").map(Number);
}
