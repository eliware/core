import { expect, jest, test } from "@jest/globals";

const readFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ readFile }));
const { default: readVrrpSnapshot } =
  await import("../../../../../../src/backend/metrics/collect/vrrp/snapshot/reader.mjs");

test("reads the default Keepalived snapshot path", async () => {
  readFile.mockResolvedValue("state");
  await expect(readVrrpSnapshot({})).resolves.toBe("state");
  expect(readFile).toHaveBeenCalledWith("/tmp/keepalived.json", "utf8");
});

test("reads a configured snapshot path with the injected reader", async () => {
  const read = jest.fn().mockResolvedValue("custom state");
  await expect(
    readVrrpSnapshot({ path: "/run/keepalived.json" }, { readFile: read }),
  ).resolves.toBe("custom state");
  expect(read).toHaveBeenCalledWith("/run/keepalived.json", "utf8");
});
