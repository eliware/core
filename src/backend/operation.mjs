import { AsyncLocalStorage } from "node:async_hooks";
const context = new AsyncLocalStorage();

export default function operation(id, run) {
  if (run) return context.run(id, run);
  return context.getStore();
}
