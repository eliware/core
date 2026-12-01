import { expect, test } from "@jest/globals";
import dispatchDnsMetric from "../../../../../../src/backend/metrics/collect/services/dispatch/dns.mjs";

test("ignores metric types outside DNS collection", () => {
  expect(dispatchDnsMetric({ type: "ntp" }, {})).toBeUndefined();
});
