import { expect, test } from "@jest/globals";
import mapLeaseSummary from "../../../../src/backend/metrics/leases/result.mjs";

test("shapes lease totals and Kea subnet details", () => {
  expect(mapLeaseSummary("isc", { activeLeases: 2 })).toEqual({
    totals: { activeLeases: 2 },
  });
  expect(mapLeaseSummary("kea-csv", { activeLeases: 2, subnets: [{ subnetId: "1" }] })).toEqual({
    totals: { activeLeases: 2 },
    subnets: [{ subnetId: "1" }],
  });
});
