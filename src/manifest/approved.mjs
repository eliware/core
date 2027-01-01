export default function approved(path) {
  return /^(?:etc\/(?:frr\/(?:frr\.conf|daemons)|kea\/kea-(?:dhcp[46]|ctrl-agent)\.conf|haproxy\/haproxy\.cfg|keepalived\/keepalived\.conf|named\.conf|chrony\.conf|sysconfig\/ip6?tables)|etc\/systemd\/system\/[a-zA-Z0-9][a-zA-Z0-9_.@-]*\.(?:service|timer)(?:\.d\/[a-zA-Z0-9_-]+\.conf)?)$/u.test(
    path,
  );
}
