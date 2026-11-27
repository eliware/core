function parseNumber(value) {
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : null;
}

export default function parseWireGuardDump(output, now = () => new Date()) {
  const interfaces = [];
  const peers = [];
  const checkedAtMs = now().getTime();
  for (const line of output.split(/\r?\n/u)) {
    if (!line) continue;
    const [name, ...values] = line.split("\t");
    if (values.length === 4) {
      interfaces.push({ interface: name, listenPort: parseNumber(values[2]) });
      continue;
    }
    if (values.length !== 8) continue;
    const handshakeSeconds = parseNumber(values[4]);
    peers.push({
      interface: name,
      publicKey: values[0],
      endpoint: values[2] === "(none)" ? null : values[2],
      allowedIPs: values[3] === "(none)" ? [] : values[3].split(","),
      lastHandshakeAt:
        handshakeSeconds === null || handshakeSeconds === 0
          ? null
          : new Date(checkedAtMs - handshakeSeconds * 1000).toISOString(),
      receivedBytes: parseNumber(values[5]),
      sentBytes: parseNumber(values[6]),
      keepaliveSeconds: parseNumber(values[7]),
    });
  }
  return {
    totals: { interfaces: interfaces.length, peers: peers.length },
    interfaces,
    peers,
  };
}
