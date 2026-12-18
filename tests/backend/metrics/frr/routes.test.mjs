import { expect, test } from "@jest/globals";
import normalizeFrrRoutes from "../../../../src/backend/metrics/frr/routes.mjs";

test("normalizes route aliases and next hops from both FRR formats", () => {
  expect(
    normalizeFrrRoutes([
      {
        network: "192.0.2.0/24",
        type: "connected",
        nexthops: [{ gateway: "192.0.2.1" }, { interfaceName: "lan0" }, {}],
        metric: 0,
        bestpath: false,
      },
      {},
    ]),
  ).toEqual([
    {
      prefix: "192.0.2.0/24",
      protocol: "connected",
      nexthops: ["192.0.2.1", "lan0"],
      metric: 0,
      selected: false,
    },
    { prefix: null, protocol: null, nexthops: [], metric: null, selected: null },
  ]);
  expect(normalizeFrrRoutes('{"10.0.0.0/24": {"protocol": "bgp"}}')).toEqual([
    { prefix: "10.0.0.0/24", protocol: "bgp", nexthops: [], metric: null, selected: null },
  ]);
  expect(normalizeFrrRoutes(null)).toEqual([]);
});
