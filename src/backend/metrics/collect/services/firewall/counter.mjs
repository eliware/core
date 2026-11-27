export default function parseFirewallCounter(value) {
  const [, packets, bytes] = /^\[(\d+):(\d+)\]$/u.exec(value);
  return { packets: Number(packets), bytes: Number(bytes) };
}
