import { AsyncLocalStorage } from "node:async_hooks";

export default function createSystemdEventDelivery({ onEvent, log }) {
  const deliveryContext = new AsyncLocalStorage();
  let deliveryQueue = Promise.resolve();

  function deliver(event) {
    deliveryQueue = deliveryQueue.then(async () => {
      try {
        await deliveryContext.run(true, () => onEvent(event));
      } catch {
        log.warn(`Systemd event handling failed for ${event.name}`);
      }
    });
    return deliveryQueue;
  }

  async function wait() {
    if (deliveryContext.getStore() !== true) await deliveryQueue;
  }

  return { deliver, wait };
}
