import { expect, test } from "@jest/globals";
import createRouterStatus from "../../src/backend/router-status.mjs";

test("combines local and peer status and calculates peer data age", () => {
  const local = { health: { status: "healthy" } };
  const peer = { name: "Router B", lastSuccessAt: "2026-11-26T11:59:00.000Z" };
  const getRouters = createRouterStatus({
    routerName: "Router A",
    pollIntervalMs: 45_000,
    getLocalStatus: () => local,
    now: () => new Date("2026-11-26T12:00:00.000Z"),
  });

  expect(getRouters(peer)).toEqual({
    checkedAt: "2026-11-26T12:00:00.000Z",
    refreshIntervalMs: 45_000,
    routers: [
      {
        name: "Router A",
        local: true,
        reachable: true,
        checkedAt: "2026-11-26T12:00:00.000Z",
        status: local,
      },
      { ...peer, dataAgeMs: 60_000 },
    ],
  });
});

test("uses a null peer age without a successful snapshot", () => {
  const getRouters = createRouterStatus({
    routerName: "Router A",
    pollIntervalMs: 45_000,
    getLocalStatus: () => null,
    now: () => new Date("2026-11-26T12:00:00.000Z"),
  });
  expect(getRouters({ lastSuccessAt: null }).routers[1].dataAgeMs).toBeNull();
});
