import { expect, jest, test } from "@jest/globals";
const defaultReadFile = jest.fn();
const defaultReadlink = jest.fn();
const readPid = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  readFile: defaultReadFile,
  readlink: defaultReadlink,
}));
jest.unstable_mockModule("../../../../../src/backend/metrics/collect/vrrp/pid.mjs", () => ({
  default: readPid,
}));
const { default: verifyKeepalivedProcess } =
  await import("../../../../../src/backend/metrics/collect/vrrp/process.mjs");

test("returns the PID of a verified Keepalived process", async () => {
  readPid.mockResolvedValueOnce(1234);
  const readFile = jest.fn().mockResolvedValueOnce("keepalived\n");
  const readlink = jest.fn().mockResolvedValue("/usr/sbin/keepalived (deleted)");
  await expect(verifyKeepalivedProcess({ pidPath: "/pid" }, { readFile, readlink })).resolves.toBe(
    1234,
  );
  expect(readPid).toHaveBeenCalledWith({ pidPath: "/pid" }, { readFile });
  expect(readFile).toHaveBeenCalledWith("/proc/1234/comm", "utf8");
  expect(readlink).toHaveBeenCalledWith("/proc/1234/exe");
});

test("rejects unavailable processes before checking the executable", async () => {
  const readlink = jest.fn();
  readPid.mockResolvedValueOnce(null);
  await expect(
    verifyKeepalivedProcess(
      { pidPath: "/pid" },
      {
        readFile: jest.fn(),
        readlink,
      },
    ),
  ).resolves.toBeNull();
  expect(readlink).not.toHaveBeenCalled();
});

test("rejects an executable that does not belong to Keepalived", async () => {
  readPid.mockResolvedValueOnce(12);
  await expect(
    verifyKeepalivedProcess(
      { pidPath: "/pid" },
      {
        readFile: jest.fn().mockResolvedValueOnce("keepalived"),
        readlink: jest.fn().mockResolvedValue("/usr/bin/other-daemon"),
      },
    ),
  ).resolves.toBeNull();
});

test("uses the default process file and link readers", async () => {
  readPid.mockResolvedValueOnce(5);
  defaultReadFile.mockResolvedValueOnce("keepalived");
  defaultReadlink.mockResolvedValue("/usr/sbin/keepalived");
  await expect(verifyKeepalivedProcess({ pidPath: "/configured-pid" })).resolves.toBe(5);
  expect(readPid).toHaveBeenCalledWith(
    { pidPath: "/configured-pid" },
    { readFile: defaultReadFile },
  );
  expect(defaultReadFile).toHaveBeenCalledWith("/proc/5/comm", "utf8");
  expect(defaultReadlink).toHaveBeenCalledWith("/proc/5/exe");
});
