import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";

const defaultReadFile = jest.fn();
const defaultRealPath = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({
  readFile: defaultReadFile,
  realpath: defaultRealPath,
}));
const { default: readSelectedDnsZoneFiles } =
  await import("../../../../../../../src/backend/metrics/collect/services/dns/zone-files/reader.mjs");

test("reads the supplied zone file names", async () => {
  const readFile = jest.fn().mockResolvedValueOnce("first").mockResolvedValueOnce("second");
  const realPath = jest.fn((path) => path);

  await expect(
    readSelectedDnsZoneFiles("/zones", ["first.zone", "second.zone"], { readFile, realPath }),
  ).resolves.toEqual([
    { fileName: "first.zone", content: "first" },
    { fileName: "second.zone", content: "second" },
  ]);
  expect(readFile.mock.calls).toEqual([
    [join("/zones", "first.zone"), "utf8"],
    [join("/zones", "second.zone"), "utf8"],
  ]);
  expect(realPath.mock.calls).toEqual([
    ["/zones"],
    [join("/zones", "first.zone")],
    [join("/zones", "second.zone")],
  ]);
});

test("uses the default file reader", async () => {
  defaultRealPath.mockImplementation((path) => path);
  defaultReadFile.mockResolvedValue("contents");
  await expect(readSelectedDnsZoneFiles("/zones", ["default.zone"])).resolves.toEqual([
    { fileName: "default.zone", content: "contents" },
  ]);
  expect(defaultReadFile).toHaveBeenCalledWith(join("/zones", "default.zone"), "utf8");
});

test("rejects a zone file that resolves outside its directory", async () => {
  const readFile = jest.fn();
  const realPath = (path) => (path === "/zones" ? path : "/private/secret.zone");

  await expect(
    readSelectedDnsZoneFiles("/zones", ["external.zone"], { readFile, realPath }),
  ).rejects.toThrow("outside its configured directory");
  expect(readFile).not.toHaveBeenCalled();
});
