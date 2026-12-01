import { expect, test } from "@jest/globals";
import createPeerRouterStatus from "../../../src/backend/peer/router-status.mjs";

test("builds the combined status response from the peer status helper", () => {
  const getRouters = createPeerRouterStatus({
    routerName: "Router A",
    pollIntervalMs: 45_000,
    getLocalStatus: () => ({ health: { status: "healthy" } }),
    getPeer: () => ({ name: "Router B", lastSuccessAt: "2026-11-26T11:59:00.000Z" }),
    now: () => new Date("2026-11-26T12:00:00.000Z"),
  });

  expect(getRouters().routers[1]).toMatchObject({
    name: "Router B",
    dataAgeMs: 60_000,
  });
});
