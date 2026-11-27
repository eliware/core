export default function validateDdnsService(body) {
  return Number.isInteger(body.port) && body.port >= 1 && body.port <= 65535
    ? []
    : ["port must be between 1 and 65535"];
}
