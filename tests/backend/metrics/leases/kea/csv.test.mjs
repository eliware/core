import { expect, test } from "@jest/globals";
import summarizeKeaLeases from "../../../../../src/backend/metrics/leases/kea/csv.mjs";

const now = Date.parse("2026-11-19T12:00:00Z");
const headers =
  "address,hwaddr,client_id,valid_lifetime,expire,subnet_id,fqdn_fwd,fqdn_rev,hostname,state,user_context,pool_id";

test("counts active, unexpired Kea CSV leases", () => {
  expect(
    summarizeKeaLeases(`${headers}\n"10.0.0.2","aa",,3600,1795093200,1,0,0,"host",0,,1\n`, now),
  ).toMatchObject({ activeLeases: 1, subnets: [{ subnetId: "1", activeLeases: 1 }] });
});

test("ignores missing, expired, and inactive Kea leases", () => {
  const rows = [
    '"",aa,,3600,1795093200,1,0,0,host,0,,1',
    '"10.0.0.3",aa,,3600,1795093200,1,0,0,host,3,,1',
    '"10.0.0.4",aa,,3600,1000000000,1,0,0,host,0,,1',
  ].join("\n");
  expect(summarizeKeaLeases(`${headers}\n${rows}`, now).activeLeases).toBe(0);
  expect(summarizeKeaLeases("", now).activeLeases).toBe(0);
});

test("groups active leases under an unknown subnet when the CSV omits subnet IDs", () => {
  expect(summarizeKeaLeases('address,expire,state\n"10.0.0.2",1795093200,0\n', now)).toMatchObject({
    subnets: [{ subnetId: "Unknown subnet", activeLeases: 1 }],
  });
});
