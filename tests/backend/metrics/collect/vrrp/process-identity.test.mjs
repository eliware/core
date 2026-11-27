import { expect, test } from "@jest/globals";
import isKeepalivedProcess from "../../../../../src/backend/metrics/collect/vrrp/process-identity.mjs";

test("verifies the process name and executable identity", async () => {
  const readFile = async () => "keepalived\n";
  const readlink = async () => "/usr/sbin/keepalived (deleted)";
  await expect(isKeepalivedProcess(1234, { readFile, readlink })).resolves.toBe(true);
});

test.each([
  ["systemd", "/usr/sbin/keepalived"],
  ["keepalived", "/usr/bin/other-daemon"],
])("rejects %s with executable %s", async (name, executable) => {
  await expect(
    isKeepalivedProcess(1234, {
      readFile: async () => name,
      readlink: async () => executable,
    }),
  ).resolves.toBe(false);
});
