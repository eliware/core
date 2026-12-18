import { expect, test } from "@jest/globals";
import summarizeFrr from "../../../src/backend/metrics/frr.mjs";

test("summarizes FRR BGP peers and route paths", () => {
  expect(
    summarizeFrr(
      {
        ipv4Unicast: {
          peers: {
            "10.0.0.2": { hostname: "router-b", remoteAs: 65002, state: "Established", pfxRcd: 3 },
            "10.0.0.3": { remoteAs: 65003, state: "Idle" },
          },
        },
      },
      {
        "10.0.0.0/24": [{ protocol: "bgp", nexthops: [{ ip: "10.0.0.2" }], selected: true }],
      },
    ),
  ).toEqual({
    totals: { peers: 2, established: 1, down: 1, routes: 1 },
    peers: [
      {
        address: "10.0.0.2",
        description: "router-b",
        remoteAs: 65002,
        state: "Established",
        prefixesReceived: 3,
        prefixesSent: null,
        uptime: null,
      },
      {
        address: "10.0.0.3",
        description: null,
        remoteAs: 65003,
        state: "Idle",
        prefixesReceived: null,
        prefixesSent: null,
        uptime: null,
      },
    ],
    routes: [
      {
        prefix: "10.0.0.0/24",
        protocol: "bgp",
        nexthops: ["10.0.0.2"],
        metric: null,
        selected: true,
      },
    ],
  });
});

test("handles empty FRR route and peer tables", () => {
  expect(summarizeFrr("{}", "{}")).toEqual({
    totals: { peers: 0, established: 0, down: 0, routes: 0 },
    peers: [],
    routes: [],
  });
});
