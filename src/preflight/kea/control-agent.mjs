export default function validateControlAgentService(body) {
  return Number.isInteger(body["http-port"]) &&
    body["http-port"] >= 1 &&
    body["http-port"] <= 65535 &&
    body["control-sockets"]
    ? []
    : ["http-port and control-sockets are required and valid"];
}
