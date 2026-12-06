import { expect, jest, test } from "@jest/globals";
const defaultReadFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ readFile: defaultReadFile }));
const { default: readKeepalivedPid } =
  await import("../../../../../src/backend/metrics/collect/vrrp/pid.mjs");

test("reads a valid PID from the configured file", async () => {
  const readFile = jest.fn().mockResolvedValue("1234\n");
  await expect(readKeepalivedPid({ pidPath: "/pid" }, { readFile })).resolves.toBe(1234);
  expect(readFile).toHaveBeenCalledWith("/pid", "utf8");
});

test("uses the default PID file", async () => {
  defaultReadFile.mockResolvedValueOnce("12");
  await expect(readKeepalivedPid({})).resolves.toBe(12);
  expect(defaultReadFile).toHaveBeenCalledWith("/run/keepalived.pid", "utf8");
});

test("rejects invalid, unsafe, and nonpositive PIDs", async () => {
  for (const value of ["", "abc", "0", "-1", "1.5", "9007199254740992"]) {
    await expect(
      readKeepalivedPid({}, { readFile: jest.fn().mockResolvedValue(value) }),
    ).resolves.toBe(null);
  }
});
