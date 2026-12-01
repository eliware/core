import { expect, test } from "@jest/globals";
import parseKeaCsvRow from "../../../../../../src/backend/metrics/leases/kea/csv/row.mjs";

test("tokenizes quoted commas and trailing empty fields", () => {
  expect(parseKeaCsvRow('"router, west",value,')).toEqual(["router, west", "value", ""]);
});
