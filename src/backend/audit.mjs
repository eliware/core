import { channel } from "node:diagnostics_channel";
const operations = channel("eliware.core.operation");

export default function audit(caller, operation, target, result) {
  operations.publish({ event: "core.operation", caller, operation, target, result });
}
