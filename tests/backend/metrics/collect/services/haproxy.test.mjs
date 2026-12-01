import { expect, jest, test } from "@jest/globals";
import { EventEmitter } from "node:events";
import collectServiceMetric from "../../../../../src/backend/metrics/collect/services.mjs";

test("collects HAProxy stats through the injected socket reader", async () => {
  const socket = jest
    .fn()
    .mockResolvedValue(
      "# pxname,svname,status,scur,stot,bin,bout,econ,eresp\nweb,BACKEND,UP,0,1,2,3,0,0\n",
    );
  await expect(
    collectServiceMetric({ type: "haproxy", socketPath: "/run/haproxy.sock" }, { socket }),
  ).resolves.toMatchObject({ totals: { backends: 1 } });
  expect(socket).toHaveBeenCalledWith("/run/haproxy.sock", 10_000);
});

test("collects HAProxy stats through an injected connection", async () => {
  const response =
    "# pxname,svname,status,scur,stot,bin,bout,econ,eresp\nweb,BACKEND,UP,0,1,2,3,0,0\n";
  const socket = new EventEmitter();
  socket.setEncoding = jest.fn();
  socket.end = jest.fn(() => {
    socket.emit("data", response);
    socket.emit("end");
  });
  socket.destroy = jest.fn();
  const connect = jest.fn(() => socket);
  const result = collectServiceMetric(
    { type: "haproxy", socketPath: "/run/haproxy.sock" },
    { connect },
  );
  socket.emit("connect");
  await expect(result).resolves.toMatchObject({ totals: { backends: 1 } });
});
