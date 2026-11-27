import { expect, jest, test } from "@jest/globals";
const defaultReadFile = jest.fn();
const defaultReadlink = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  readFile: defaultReadFile,
  readlink: defaultReadlink,
}));
const { default: verifyKeepalivedProcess } =
  await import("../../../../../src/backend/metrics/collect/vrrp/process.mjs");

test("returns the PID of a verified Keepalived process", async () => {
  const readFile = jest.fn().mockResolvedValueOnce("1234").mockResolvedValueOnce("keepalived\n");
  const readlink = jest.fn().mockResolvedValue("/usr/sbin/keepalived (deleted)");
  await expect(verifyKeepalivedProcess({ pidPath: "/pid" }, { readFile, readlink })).resolves.toBe(
    1234,
  );
  expect(readFile).toHaveBeenNthCalledWith(1, "/pid", "utf8");
  expect(readFile).toHaveBeenNthCalledWith(2, "/proc/1234/comm", "utf8");
  expect(readlink).toHaveBeenCalledWith("/proc/1234/exe");
});

test("rejects invalid process IDs and names before checking the executable", async () => {
  const readlink = jest.fn();
  await expect(
    verifyKeepalivedProcess({}, { readFile: jest.fn().mockResolvedValueOnce("0"), readlink }),
  ).resolves.toBeNull();
  await expect(
    verifyKeepalivedProcess(
      { pidPath: "/pid" },
      {
        readFile: jest.fn().mockResolvedValueOnce("12").mockResolvedValueOnce("systemd"),
        readlink,
      },
    ),
  ).resolves.toBeNull();
  expect(readlink).not.toHaveBeenCalled();
});

test("rejects an executable that does not belong to Keepalived", async () => {
  await expect(
    verifyKeepalivedProcess(
      { pidPath: "/pid" },
      {
        readFile: jest.fn().mockResolvedValueOnce("12").mockResolvedValueOnce("keepalived"),
        readlink: jest.fn().mockResolvedValue("/usr/bin/other-daemon"),
      },
    ),
  ).resolves.toBeNull();
});

test("uses the default process file and link readers", async () => {
  defaultReadFile.mockResolvedValueOnce("5").mockResolvedValueOnce("keepalived");
  defaultReadlink.mockResolvedValue("/usr/sbin/keepalived");
  await expect(verifyKeepalivedProcess({ pidPath: "/configured-pid" })).resolves.toBe(5);
  expect(defaultReadFile).toHaveBeenNthCalledWith(1, "/configured-pid", "utf8");
  expect(defaultReadFile).toHaveBeenNthCalledWith(2, "/proc/5/comm", "utf8");
  expect(defaultReadlink).toHaveBeenCalledWith("/proc/5/exe");
});
