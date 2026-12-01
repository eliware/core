import { expect, test } from "@jest/globals";
import dispatchNetworkMetric from "../../../../../../src/backend/metrics/collect/services/dispatch/network.mjs";

test("ignores metric types outside network collection", () => {
  expect(dispatchNetworkMetric({ type: "haproxy" }, {})).toBeUndefined();
});
