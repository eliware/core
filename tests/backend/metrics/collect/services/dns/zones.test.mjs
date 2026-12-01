import { expect, test } from "@jest/globals";
import collectDnsZones from "../../../../../../src/backend/metrics/collect/services/dns/zones.mjs";

test("rejects an unset zone directory", async () => {
  await expect(collectDnsZones({})).rejects.toThrow("DNS zone directory is not configured.");
});
