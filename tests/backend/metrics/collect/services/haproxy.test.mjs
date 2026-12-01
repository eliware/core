import { expect, jest, test } from "@jest/globals";
const readSocket = jest.fn();
jest.unstable_mockModule("../../../../../src/backend/metrics/socket-reader.mjs", () => ({
  default: readSocket,
}));
const { default: collectServiceMetric } =
  await import("../../../../../src/backend/metrics/collect/services/haproxy.mjs");

test("collects HAProxy stats through the injected socket reader", async () => {
  const socket = jest
    .fn()
    .mockResolvedValue(
      "# pxname,svname,status,scur,stot,bin,bout,econ,eresp\nweb,BACKEND,UP,0,1,2,3,0,0\n",
    );
  await expect(
    collectServiceMetric({ socketPath: "/run/haproxy.sock" }, { socket, timeoutMs: 10_000 }),
  ).resolves.toMatchObject({ totals: { backends: 1 } });
  expect(socket).toHaveBeenCalledWith("/run/haproxy.sock", 10_000);
});

test("passes an injected connection to the shared socket reader", async () => {
  const socket = jest.fn();
  const connect = jest.fn();
  readSocket.mockResolvedValue(
    "# pxname,svname,status,scur,stot,bin,bout,econ,eresp\nweb,BACKEND,UP,0,1,2,3,0,0\n",
  );
  await expect(
    collectServiceMetric(
      { socketPath: "/run/haproxy.sock" },
      { connect, socket, timeoutMs: 10_000 },
    ),
  ).resolves.toMatchObject({ totals: { backends: 1 } });
  expect(readSocket).toHaveBeenCalledWith("/run/haproxy.sock", 10_000, connect);
  expect(socket).not.toHaveBeenCalled();
});
