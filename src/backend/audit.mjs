import currentOperation from "./operation.mjs";
import { randomUUID } from "node:crypto";
import { channel } from "node:diagnostics_channel";
const localId = randomUUID();
const operations = channel("eliware.core.operation");

export default function audit(
  caller,
  operation,
  target,
  result,
  { operationId = currentOperation() ?? (caller === "local" ? localId : randomUUID()) } = {},
) {
  operations.publish({ event: "core.operation", operationId, caller, operation, target, result });
}
