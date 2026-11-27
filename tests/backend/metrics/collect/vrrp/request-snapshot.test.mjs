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
  expect(signalProcess).toHaveBeenCalledWith(1234, 36);
  expect(wait).toHaveBeenCalledWith(50);
});
