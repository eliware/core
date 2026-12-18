import { expect, test } from "@jest/globals";
import normalizeFrrPeers from "../../../../src/backend/metrics/frr/peers.mjs";

test("normalizes peer aliases across FRR tables", () => {
  expect(
    normalizeFrrPeers({
      peers: {
        "10.0.0.9": {
          description: "router",
          remote_as: 65009,
          peerState: "Established",
          prefixReceived: 0,
          prefixSent: 5,
          peerUptime: "1d",
        },
      },
      ipv6Unicast: { peers: { "2001:db8::1": {} } },
    }),
  ).toEqual([
    {
      address: "10.0.0.9",
      description: "router",
      remoteAs: 65009,
      state: "Established",
      prefixesReceived: 0,
      prefixesSent: 5,
      uptime: "1d",
    },
    {
      address: "2001:db8::1",
      description: null,
      remoteAs: null,
      state: "unknown",
      prefixesReceived: null,
      prefixesSent: null,
      uptime: null,
    },
  ]);
  expect(normalizeFrrPeers(null)).toEqual([]);
});
