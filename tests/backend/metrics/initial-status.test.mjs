import { expect, test } from "@jest/globals";
import createInitialMetricsStatus from "../../../src/backend/metrics/initial-status.mjs";

test("creates unknown component records from configured metric sources", () => {
  expect(
    createInitialMetricsStatus([
      { component: { id: "dns", name: "DNS" }, metric: { type: "dns-cache" } },
    ]),
  ).toEqual({
    checkedAt: null,
    components: [
      {
        id: "dns",
        name: "DNS",
        type: "dns-cache",
        status: "unknown",
        checkedAt: null,
        detail: "Waiting for first check",
        values: null,
      },
    ],
  });
  expect(createInitialMetricsStatus([])).toEqual({ checkedAt: null, components: [] });
});
