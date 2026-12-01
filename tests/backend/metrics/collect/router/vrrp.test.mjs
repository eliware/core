import { expect, jest, test } from "@jest/globals";

const defaultReadFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  readFile: defaultReadFile,
  readlink: jest.fn(),
}));
const { default: collectRouterVrrp } =
  await import("../../../../../src/backend/metrics/collect/router/vrrp.mjs");

test("uses the configured VRRP snapshot when signaling is unavailable", async () => {
  const readFile = jest.fn(async (path) =>
    path === "/pid"
      ? "1234"
      : path === "/proc/1234/comm"
        ? "keepalived"
        : '{"v1":[{"data":{"iname":"VI_LAN","state":2}}]}',
  );
  const wait = jest.fn();
  await expect(
    collectRouterVrrp(
      { type: "vrrp", pidPath: "/pid", path: "/vrrp.json" },
      {
        run: jest.fn().mockResolvedValue({ stdout: "36\n" }),
        readFile,
        readlink: async () => "/usr/sbin/keepalived",
        verifyProcess: async () => 1234,
        signalProcess: jest.fn(() => {
          throw new Error("permission denied");
        }),
        vrrpDelayMs: 25,
        wait,
        timeoutMs: 1000,
      },
    ),
  ).resolves.toMatchObject({ totals: { instances: 1, master: 1 } });
  expect(wait).not.toHaveBeenCalled();
  expect(readFile).toHaveBeenLastCalledWith("/vrrp.json", "utf8");
});

test("uses the default VRRP snapshot delay", async () => {
  const wait = jest.fn();
  await expect(
    collectRouterVrrp(
      { type: "vrrp", pidPath: "/pid", path: "/vrrp.json" },
      {
        run: jest.fn().mockResolvedValue({ stdout: "36\n" }),
        readFile: async (path) =>
          path === "/pid"
            ? "1234"
            : path === "/proc/1234/comm"
              ? "keepalived"
              : '{"v1":[{"data":{"iname":"VI_LAN","state":2}}]}',
        readlink: async () => "/usr/sbin/keepalived",
        verifyProcess: async () => 1234,
        signalProcess: jest.fn(),
        wait,
      },
    ),
  ).resolves.toMatchObject({ totals: { instances: 1, master: 1 } });
  expect(wait).toHaveBeenCalledWith(50);
});

test("provides request defaults when no VRRP dependencies are supplied", async () => {
  defaultReadFile.mockImplementation(async (path) =>
    path === "/run/keepalived.pid" ? "0" : '{"v1":[]}',
  );
  await expect(collectRouterVrrp({ type: "vrrp" })).resolves.toMatchObject({
    totals: { instances: 0 },
  });
});
