import { afterAll, expect, jest, test } from "@jest/globals";

const fs = {
  lstat: jest.fn(),
  mkdir: jest.fn(),
  readFile: jest.fn(),
  rename: jest.fn(),
  unlink: jest.fn(),
  writeFile: jest.fn(),
};
jest.unstable_mockModule("node:fs/promises", () => fs);
const { write: cacheWireguardObservation, read: readWireguardCache } = (
  await import("../../../../src/backend/peer/wireguard/cache.mjs")
).default();
const originalGetuid = Object.getOwnPropertyDescriptor(process, "getuid");
Object.defineProperty(process, "getuid", { value: () => 123, configurable: true });
afterAll(() => {
  if (originalGetuid) Object.defineProperty(process, "getuid", originalGetuid);
  else delete process.getuid;
});

const policy = {
  peerPublicKey: "key",
  group: "group",
  allowedAddresses: ["192.0.2.1"],
  maxAgeMs: 30000,
};
const now = Date.parse("2026-01-01T00:00:11Z");
const checkedAt = "2026-01-01T00:00:10Z";
const observation = {
  address: "192.0.2.1",
  port: 1234,
  peerIdentity: "key",
  group: "group",
  role: "MASTER",
  observedAt: checkedAt,
  handshakeAt: "2026-01-01T00:00:09Z",
};
const local = {
  metrics: {
    components: [
      {
        type: "vrrp",
        status: "healthy",
        checkedAt,
        values: { instances: [{ name: "group", state: "BACKUP" }] },
      },
    ],
  },
};
const missing = Object.assign(new Error("missing"), { code: "ENOENT" });
const directory = { isDirectory: () => true, mode: 0o700, uid: 123 };
const file = { isFile: () => true, mode: 0o600, uid: 123 };

test("stores only fresh observations in a private cache", async () => {
  fs.lstat.mockReset().mockResolvedValueOnce(directory).mockRejectedValueOnce(missing);
  fs.writeFile.mockResolvedValue(undefined);
  fs.rename.mockResolvedValue(undefined);
  fs.unlink.mockRejectedValue(missing);
  await expect(
    cacheWireguardObservation({
      snapshot: { wireguardObservation: observation },
      local,
      policy,
      directory: "/cache",
      now,
    }),
  ).resolves.toBe(true);
  expect(fs.writeFile).toHaveBeenCalledWith(expect.any(String), JSON.stringify(observation), {
    mode: 0o600,
    flag: "wx",
  });
  expect(fs.rename).toHaveBeenCalledTimes(1);
  fs.lstat.mockResolvedValueOnce(directory).mockResolvedValueOnce(file);
  fs.readFile.mockResolvedValue(JSON.stringify(observation));
  await expect(
    cacheWireguardObservation({
      snapshot: { wireguardObservation: observation },
      local,
      policy,
      directory: "/cache",
      now,
    }),
  ).resolves.toBe(false);
});

test("rejects unsafe cache permissions and propagates unexpected errors", async () => {
  fs.lstat.mockResolvedValueOnce({ ...directory, mode: 0o755 });
  await expect(readWireguardCache("/cache")).rejects.toThrow("directory must be private");
  fs.lstat.mockResolvedValueOnce(directory).mockResolvedValueOnce({ ...file, uid: 456 });
  await expect(readWireguardCache("/cache")).rejects.toThrow("cache must be private");
  fs.lstat.mockResolvedValueOnce(directory).mockRejectedValueOnce(new Error("denied"));
  await expect(readWireguardCache("/cache")).rejects.toThrow("denied");
});

test("handles cache cleanup errors and the default clock", async () => {
  await expect(cacheWireguardObservation({ policy: null })).resolves.toBe(false);
  fs.lstat.mockResolvedValueOnce(directory).mockRejectedValueOnce(missing);
  fs.unlink.mockRejectedValueOnce(new Error("cleanup denied"));
  await expect(
    cacheWireguardObservation({
      snapshot: { wireguardObservation: observation },
      local,
      policy,
      directory: "/cache",
      now,
    }),
  ).rejects.toThrow("cleanup denied");
});
