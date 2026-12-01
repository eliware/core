import { expect, jest, test } from "@jest/globals";
import readSelectedDnsZoneFiles from "../../../../../../../src/backend/metrics/collect/services/dns/zone-files/reader.mjs";
import selectDnsZoneFileEntries from "../../../../../../../src/backend/metrics/collect/services/dns/zone-files/entries.mjs";

test("enumerates and reads only entries selected by the caller", async () => {
  const readDirectory = jest
    .fn()
    .mockResolvedValue([
      "",
      ".hidden",
      { name: "nested", isDirectory: () => true },
      { name: "first.zone", isDirectory: () => false },
      "second.zone",
    ]);
  const readFile = jest.fn().mockResolvedValueOnce("first").mockResolvedValueOnce("second");

  await expect(
    readSelectedDnsZoneFiles("/zones", selectDnsZoneFileEntries, { readDirectory, readFile }),
  ).resolves.toEqual([
    { fileName: "first.zone", content: "first" },
    { fileName: "second.zone", content: "second" },
  ]);
  expect(readDirectory).toHaveBeenCalledWith("/zones");
  expect(readFile).toHaveBeenCalledTimes(2);
});
