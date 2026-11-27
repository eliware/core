import parseTcpEndpoint from "./port.mjs";

export default function parseEndpoints(port, webhookPort) {
  const tcpEndpoint = parseTcpEndpoint(port);
  const webhookEndpoint = parseTcpEndpoint(webhookPort);
  if (tcpEndpoint === webhookEndpoint) {
    throw new Error("PORT and WEBHOOK_PORT must use different TCP endpoints.");
  }
  return { tcpEndpoint, webhookEndpoint };
}
