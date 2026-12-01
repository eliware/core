import { expect, jest, test } from "@jest/globals";
import { join } from "node:path";

const defaultReadFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ readFile: defaultReadFile }));
const { default: readSelectedDnsZoneFiles } =
  await import("../../../../../../../src/backend/metrics/collect/services/dns/zone-files/reader.mjs");

test("reads the supplied zone file names", async () => {
  const readFile = jest.fn().mockResolvedValueOnce("first").mockResolvedValueOnce("second");

  await expect(
    readSelectedDnsZoneFiles("/zones", ["first.zone", "second.zone"], { readFile }),
  ).resolves.toEqual([
    { fileName: "first.zone", content: "first" },
    { fileName: "second.zone", content: "second" },
  ]);
  expect(readFile.mock.calls).toEqual([
    [join("/zones", "first.zone"), "utf8"],
    [join("/zones", "second.zone"), "utf8"],
  ]);
});

test("uses the default file reader", async () => {
  defaultReadFile.mockResolvedValue("contents");
  await expect(readSelectedDnsZoneFiles("/zones", ["default.zone"])).resolves.toEqual([
    { fileName: "default.zone", content: "contents" },
  ]);
  expect(defaultReadFile).toHaveBeenCalledWith(join("/zones", "default.zone"), "utf8");
});
