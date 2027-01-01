import { channel } from "node:diagnostics_channel";

export default function registerAuditOutput(write) {
  const operations = channel("eliware.core.operation");
  const record = (entry) => write(JSON.stringify(entry));
  operations.subscribe(record);
  return () => operations.unsubscribe(record);
}
