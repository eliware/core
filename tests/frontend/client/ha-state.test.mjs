import { expect, test } from "@jest/globals";
import formatHighAvailability from "../../../src/frontend/client/ha-state.mjs";

test("shows local VRRP role when a configured peer is unavailable", () => {
  const routers = [
    {
      name: "Router A",
      status: {
        metrics: { components: [{ type: "vrrp", values: { instances: [{ state: "MASTER" }] } }] },
      },
    },
  ];
  expect(formatHighAvailability(routers, { configured: true, reachable: false })).toBe(
    "Peer unavailable · Router A · MASTER",
  );
});

test("shows peer roles or an unavailable state when no role data exists", () => {
  expect(formatHighAvailability(undefined, undefined)).toBe("VRRP state unavailable");
  expect(formatHighAvailability([], { configured: true, reachable: false })).toBe(
    "Peer unavailable",
  );
  expect(
    formatHighAvailability(
      [
        { status: null },
        {
          status: {
            metrics: {
              components: [{ type: "ntp" }, { type: "vrrp" }, { type: "vrrp", values: {} }],
            },
          },
        },
      ],
      { configured: true, reachable: true },
    ),
  ).toBe("VRRP state unavailable");
  expect(
    formatHighAvailability(
      [{ status: { metrics: { components: [{ type: "vrrp", values: { instances: [{}] } }] } } }],
      { configured: true, reachable: true },
    ),
  ).toBe("Router · UNKNOWN");
  expect(
    formatHighAvailability(
      [
        {
          name: "Router B",
          status: {
            metrics: {
              components: [{ type: "vrrp", values: { instances: [{ state: "BACKUP" }] } }],
            },
          },
        },
      ],
      { configured: true, reachable: true },
    ),
  ).toBe("Router B · BACKUP");
});
