const destinations = new Map([
  ["cli-access", "/etc/eliware/core/cli-access.json"],
  ["environment", "/etc/eliware/core/router.env"],
  ["wg-private", "/etc/wireguard/wg0.key"],
  ["wg-public", "/etc/wireguard/wg0-public.key"],
  ["wg-psk", "/etc/wireguard/wg0.psk"],
  ["kea-password", "/etc/kea/kea-api-password"],
  ["authorized-keys", "/root/.ssh/authorized_keys"],
  ["rsa-private", "/root/.ssh/id_rsa"],
  ["rsa-public", "/root/.ssh/id_rsa.pub"],
  ["known-hosts", "/root/.ssh/known_hosts"],
  ["known-hosts-old", "/root/.ssh/known_hosts.old"],
]);
export default function destination(name) {
  return destinations.get(name);
}
