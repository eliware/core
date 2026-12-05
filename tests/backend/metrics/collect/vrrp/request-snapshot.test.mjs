import { expect, jest, test } from "@jest/globals";
import requestVrrpSnapshot from "../../../../../src/backend/metrics/collect/vrrp/request-snapshot.mjs";

test("verifies and signals the Keepalived process", async () => {
  const verifyProcess = jest.fn().mockResolvedValue(1234);
  const run = jest.fn().mockResolvedValue({ stdout: "36" });
  const signalProcess = jest.fn();
  const wait = jest.fn();
  await requestVrrpSnapshot(
    { pidPath: "/pid" },
    {
      verifyProcess,
      run,
      signalProcess,
      wait,
    },
  );
  expect(verifyProcess).toHaveBeenCalledWith({ pidPath: "/pid" });
  expect(verifyProcess).toHaveBeenCalledTimes(2);
  expect(signalProcess).toHaveBeenCalledWith(1234, 36);
  expect(wait).toHaveBeenCalledWith(50);
});

test("does not signal a process after the verified PID changes", async () => {
  const verifyProcess = jest.fn().mockResolvedValueOnce(1234).mockResolvedValueOnce(5678);
  const signalProcess = jest.fn();
  const wait = jest.fn();
  await expect(
    requestVrrpSnapshot(
      {},
      {
        verifyProcess,
        run: async () => ({ stdout: "36" }),
        signalProcess,
        wait,
      },
    ),
  ).rejects.toThrow("Keepalived process changed before signaling.");
  expect(signalProcess).not.toHaveBeenCalled();
  expect(wait).not.toHaveBeenCalled();
});

test("reports unavailable when Keepalived is not running", async () => {
  const run = jest.fn();
  await expect(requestVrrpSnapshot({}, { run, verifyProcess: async () => null })).rejects.toThrow(
    "Keepalived process is unavailable.",
  );
  expect(run).not.toHaveBeenCalled();
});

test("rejects invalid snapshot signals", async () => {
  const signalProcess = jest.fn();
  const wait = jest.fn();
  await expect(
    requestVrrpSnapshot(
      {},
      {
        verifyProcess: async () => 1234,
        run: async () => ({ stdout: "not a signal" }),
        signalProcess,
        wait,
      },
    ),
  ).rejects.toThrow("Keepalived returned an invalid JSON signal.");
  expect(signalProcess).not.toHaveBeenCalled();
  expect(wait).not.toHaveBeenCalled();
});
