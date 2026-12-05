import { createLogger, registerHandlers, registerSignals } from "@eliware/common";

export default function createRuntimeAdapters() {
  return { createLogger, registerHandlers, registerSignals };
}
