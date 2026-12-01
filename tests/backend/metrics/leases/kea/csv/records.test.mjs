import { expect, test } from "@jest/globals";
import parseKeaCsvRecords from "../../../../../../src/backend/metrics/leases/kea/csv/records.mjs";

test("parses header-based rows and quoted commas", () => {
  expect(parseKeaCsvRecords('address,hostname\n"10.0.0.2","router, west"\n')).toEqual([
    { address: "10.0.0.2", hostname: "router, west" },
  ]);
});

test("returns no records without a header and data row", () => {
  expect(parseKeaCsvRecords("")).toEqual([]);
  expect(parseKeaCsvRecords("address,state")).toEqual([]);
});

test("handles CSV rows with a trailing empty field", () => {
  expect(parseKeaCsvRecords("address,state\n10.0.0.2,0,\n")).toEqual([
    { address: "10.0.0.2", state: "0" },
  ]);
});
