import { expect, jest, test } from "@jest/globals";
import readSocket from "../../../../../../src/backend/metrics/collect/services/adapters/socket.mjs";

test("passes socket arguments to the HAProxy socket reader", async () => {
  const listeners = {};
  const connection = {
    setEncoding: jest.fn(),
    on: jest.fn((event, handler) => {
      listeners[event] = handler;
    }),
    end: jest.fn(),
    destroy: jest.fn(),
  };
  const connect = jest.fn(() => connection);
  const result = readSocket("/tmp/service.sock", 100, connect);
  listeners.end();
  await expect(result).resolves.toBe("");
  expect(connect).toHaveBeenCalledWith("/tmp/service.sock");
});
