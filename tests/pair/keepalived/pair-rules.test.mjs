import { expect, test } from "@jest/globals";
import createPairRepo from "../../../test-fixtures/core-pair.mjs";
import parseInstances from "../../../src/pair/keepalived/instances.mjs";
import validateKeepalivedPair from "../../../src/pair/keepalived/pair-rules.mjs";

const first = parseInstances(createPairRepo("core1")["etc/keepalived/keepalived.conf"]);
const second = parseInstances(createPairRepo("core2")["etc/keepalived/keepalived.conf"]);

test("coordinates valid pair checks", () => {
  expect(
    validateKeepalivedPair({ routerId: "10.0.0.1" }, { routerId: "10.0.0.2" }, first, second),
  ).toEqual([]);
});

test("coordinates mismatched instance sets", () => {
  expect(
    validateKeepalivedPair({ routerId: "10.0.0.1" }, { routerId: "10.0.0.2" }, first, new Map()),
  ).toEqual([
    "Keepalived VRRP instance sets must match.",
    "Keepalived partner is missing VI_169.",
    "Keepalived partner is missing VI_170.",
  ]);
});
