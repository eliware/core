import { test, expect } from "@jest/globals";
import signals from "../../../src/backend/availability/signals.mjs";
test("tracks BGP changes and freshness without publishing addresses", () => {
  const previous = {};
  const metrics = { components: [] };
  const health = { units: [{ name: "kea-dhcp4.service", status: "healthy" }] };
  const read = () => signals({ metrics, health }, 900000, previous);
  expect(read().samples).toBe("unknown");
  metrics.checkedAt = new Date(1).toISOString();
  const peer = { address: "private", state: "Established" };
  metrics.components = [
    {
      type: "frr",
      checkedAt: "first",
      values: { totals: { established: 1, down: 0, routes: 1 }, peers: [peer] },
    },
    {
      type: "wireguard-peers",
      values: {
        peers: [{ endpoint: "private", lastHandshakeAt: new Date(899000).toISOString() }, {}],
      },
    },
    { type: "dhcp-leases", values: { totals: { activeLeases: 3 } } },
  ];
  expect(read().samples).toBe("stale");
  peer.state = "Idle";
  metrics.components[0].checkedAt = "second";
  metrics.checkedAt = new Date(899000).toISOString();
  expect(read()).toMatchObject({
    samples: "recent",
    routing: { lastBgpChange: "second" },
    dhcp: { leases: 3 },
    endpoints: [{ handshakeAgeMs: 1000 }, { handshakeAgeMs: null }],
  });
  expect(JSON.stringify(read())).not.toContain("private");
});
