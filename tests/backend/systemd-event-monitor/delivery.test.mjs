import { expect, jest, test } from "@jest/globals";
import createSystemdEventDelivery from "../../../src/backend/systemd-event-monitor/delivery.mjs";

test("delivers queued events in order and waits for callbacks", async () => {
  const completed = [];
  const delivery = createSystemdEventDelivery({
    onEvent: async (event) => {
      await Promise.resolve();
      completed.push(event.name);
    },
    log: { warn: jest.fn() },
  });
  const first = delivery.deliver({ name: "first" });
  delivery.deliver({ name: "second" });
  await delivery.wait();
  await first;
  expect(completed).toEqual(["first", "second"]);
});

test("logs callback errors and avoids waiting from inside a callback", async () => {
  const log = { warn: jest.fn() };
  let delivery;
  let callbackCompleted = false;
  delivery = createSystemdEventDelivery({
    onEvent: async (event) => {
      await delivery.wait();
      callbackCompleted = true;
      if (event.name === "failed") throw new Error("callback failed");
    },
    log,
  });
  await delivery.deliver({ name: "failed" });
  expect(callbackCompleted).toBe(true);
  expect(log.warn).toHaveBeenCalledWith("Systemd event handling failed for failed");
});
