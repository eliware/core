import { expect, jest, test } from "@jest/globals";

const defaultReadFile = jest.fn();
const defaultReadlink = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  readFile: defaultReadFile,
  readlink: defaultReadlink,
}));
const { default: collectVrrp } = await import("../../../../src/backend/metrics/collect/vrrp.mjs");
const state = '{"v1":[{"data":{"iname":"VI_LAN","state":2}}]}';

test("signals Keepalived and summarizes its refreshed snapshot", async () => {
  const readFile = jest.fn().mockResolvedValue(state);
  const run = jest.fn().mockResolvedValue({ stdout: "36\n" });
  const signalProcess = jest.fn();
  const wait = jest.fn().mockResolvedValue(undefined);
  await expect(
    collectVrrp(
      { pidPath: "/pid", path: "/state" },
      { readFile, verifyProcess: async () => 1234, run, signalProcess, wait },
    ),
  ).resolves.toMatchObject({ totals: { instances: 1, master: 1 } });
  expect(run).toHaveBeenCalledWith("/proc/1234/exe", ["--signum=JSON"], { timeout: 10_000 });
  expect(signalProcess).toHaveBeenCalledWith(1234, 36);
  expect(readFile).toHaveBeenLastCalledWith("/state", "utf8");
});

test("uses default filesystem dependencies", async () => {
  defaultReadFile.mockImplementation(async (path) =>
    path === "/run/keepalived.pid" ? "1234" : path === "/proc/1234/comm" ? "keepalived" : state,
  );
  defaultReadlink.mockResolvedValue("/usr/sbin/keepalived");
  await expect(
    collectVrrp(
      {},
      {
        run: async () => ({ stdout: "36" }),
        signalProcess: jest.fn(),
        vrrpDelayMs: 0,
      },
    ),
  ).resolves.toMatchObject({ totals: { instances: 1, master: 1 } });
});
