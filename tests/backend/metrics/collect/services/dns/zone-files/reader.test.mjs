import { expect, jest, test } from "@jest/globals";
import readSelectedDnsZoneFiles from "../../../../../../../src/backend/metrics/collect/services/dns/zone-files/reader.mjs";

test("enumerates and reads only entries selected by the caller", async () => {
  const readDirectory = jest.fn().mockResolvedValue(["first.zone", "second.zone"]);
  const readFile = jest.fn().mockResolvedValueOnce("first").mockResolvedValueOnce("second");
  const selectEntries = jest.fn((entries) => entries.slice(0, 1));

  await expect(
    readSelectedDnsZoneFiles("/zones", selectEntries, { readDirectory, readFile }),
  ).resolves.toEqual([{ fileName: "first.zone", content: "first" }]);
  expect(readDirectory).toHaveBeenCalledWith("/zones");
  expect(readFile).toHaveBeenCalledTimes(1);
});
