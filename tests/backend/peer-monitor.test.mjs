import register from "../../src/backend/audit-output.mjs";
import { expect, jest, test } from "@jest/globals";
import createPeerMonitor from "../../src/backend/peer-monitor.mjs";

const local = { health: { status: "healthy" }, metrics: { components: [] } };
const valid = {
  name: "Router B",
  health: { status: "healthy", units: [] },
  metrics: { components: [] },
  deployment: { status: "idle", steps: [] },
};

test("reports the local router and an unconfigured peer without fetching", async () => {
  const fetcher = jest.fn();
  const monitor = createPeerMonitor({
    routerName: "Router A",
    getLocalStatus: () => local,
    fetcher,
  });
  expect(monitor.getRouters().routers).toEqual([
    expect.objectContaining({ name: "Router A", local: true, status: local }),
    expect.objectContaining({ configured: false, reachable: false, status: null }),
  ]);
  await monitor.check();
  expect(monitor.getPeerSnapshot()).toBe(local);
  expect(monitor.isConfigured()).toBe(false);
  expect(monitor.matchesToken("Bearer secret")).toBe(false);
  expect(fetcher).not.toHaveBeenCalled();
});

test("uses peer monitor defaults when no options are supplied", () => {
  const monitor = createPeerMonitor();
  expect(monitor.matchesToken("Bearer secret")).toBe(false);
});

test("publishes and caches endpoint observations without changing peer availability", async () => {
  const now = "2026-01-01T00:00:10Z";
  const key = "A".repeat(43) + "=";
  const policy = {
    interface: "wg0",
    group: "gateway",
    peerPublicKey: key,
    virtualAddress: "192.0.2.10",
    allowedAddresses: ["192.0.2.20"],
    maxAgeMs: 30000,
  };
  const snapshot = {
    ...valid,
    metrics: {
      components: [
        {
          type: "vrrp",
          status: "healthy",
          checkedAt: now,
          values: { instances: [{ name: "gateway", state: "MASTER" }] },
        },
        {
          type: "wireguard-peers",
          status: "healthy",
          checkedAt: now,
          values: {
            peers: [
              {
                interface: "wg0",
                publicKey: key,
                endpoint: "192.0.2.20:51820",
                lastHandshakeAt: now,
              },
            ],
          },
        },
      ],
    },
  };
  const cacheObservation = jest.fn().mockResolvedValue(false);
  const monitor = createPeerMonitor({
    peerUrl: "https://router.example/api/peer/status",
    peerToken: "token",
    wireguardPolicy: policy,
    getLocalStatus: () => snapshot,
    now: () => new Date(now),
    cacheObservation,
    fetcher: async () => ({ ok: true, json: async () => snapshot }),
  });
  expect(monitor.getPeerSnapshot().wireguardObservation).toMatchObject({
    peerIdentity: key,
    port: 51820,
  });
  await monitor.check();
  expect(cacheObservation).toHaveBeenCalledTimes(1);
  cacheObservation.mockRejectedValueOnce(new Error("cache unavailable"));
  const lines = [];
  const stop = register((line) => lines.push(JSON.parse(line)));
  await monitor.check();
  cacheObservation.mockRejectedValueOnce(new Error("synthetic-secret")).mockResolvedValueOnce(true);
  await monitor.check();
  await monitor.check();
  stop();
  expect(lines.map((row) => row.result)).toEqual(["failed", "recovered"]);
  expect(lines[0].operationId).toBe(lines[1].operationId);
  expect(monitor.getRouters().routers[1].reachable).toBe(true);

  snapshot.metrics.components[0].values.instances[0].state = "BACKUP";
  expect(monitor.getPeerSnapshot()).toBe(snapshot);
});

test("fetches authenticated peer status and reports a fresh snapshot", async () => {
  const error = new Error("synthetic-secret at 192.0.2.1");
  const fetcher = jest
    .fn()
    .mockRejectedValueOnce(error)
    .mockRejectedValueOnce(error)
    .mockResolvedValue({ ok: true, json: async () => valid });
  const monitor = createPeerMonitor({
    routerName: "Router A",
    peerUrl: "https://router-b.example/api/peer/status",
    peerToken: "secret",
    getLocalStatus: () => local,
    fetcher,
    now: () => new Date("2026-11-26T12:00:00.000Z"),
  });
  const lines = [];
  const stop = register((line) => lines.push(JSON.parse(line)));
  try {
    for (let i = 0; i < 4; i++) await monitor.check();
  } finally {
    stop();
  }
  expect(lines.map((row) => row.result)).toEqual(["failed", "recovered"]);
  expect(lines[0].operationId).toBe(lines[1].operationId);
  expect(JSON.stringify(lines)).not.toMatch(/secret|router-b|192[.]0[.]2[.]1/u);
  expect(monitor.isConfigured()).toBe(true);
  expect(fetcher).toHaveBeenCalledWith("https://router-b.example/api/peer/status", {
    method: "GET",
    headers: { authorization: "Bearer secret", accept: "application/json" },
    cache: "no-store",
    redirect: "error",
    signal: expect.any(AbortSignal),
  });
  expect(monitor.getRouters().routers[1]).toMatchObject({
    name: "Router B",
    reachable: true,
    dataAgeMs: 0,
    status: expect.objectContaining({ health: valid.health }),
  });
});

test("uses the generic peer name when the peer omits its display name", async () => {
  const monitor = createPeerMonitor({
    peerUrl: "https://router-b.example/api/peer/status",
    peerToken: "secret",
    getLocalStatus: () => local,
    fetcher: async () => ({
      ok: true,
      json: async () => ({
        health: { status: "healthy", units: [] },
        metrics: { components: [] },
        deployment: { status: "idle", steps: [] },
      }),
    }),
  });
  await monitor.check();
  expect(monitor.getRouters().routers[1].name).toBe("Peer router");
});

test.each([
  () => {
    throw new Error("clock failed");
  },
  () => new Date(Number.NaN),
])("fetches peer status when the clock is invalid", async (now) => {
  const fetcher = jest.fn().mockResolvedValue({ ok: true, json: async () => valid });
  const monitor = createPeerMonitor({
    peerUrl: "https://router-b.example/api/peer/status",
    peerToken: "secret",
    getLocalStatus: () => local,
    fetcher,
    now,
  });

  await expect(monitor.check()).resolves.toMatchObject({
    routers: [
      expect.any(Object),
      expect.objectContaining({
        reachable: true,
        status: expect.objectContaining({ health: valid.health, metrics: valid.metrics }),
      }),
    ],
  });
  expect(fetcher).toHaveBeenCalledTimes(1);
});

test.each([[{ ok: false, status: 503, json: async () => valid }, "Peer returned HTTP 503."]])(
  "hides peer values when the HTTP request fails",
  async (response, error) => {
    const monitor = createPeerMonitor({
      peerUrl: "https://router-b.example/api/peer/status",
      peerToken: "secret",
      getLocalStatus: () => local,
      fetcher: async () => response,
    });
    await monitor.check();
    expect(monitor.getRouters().routers[1]).toMatchObject({
      reachable: false,
      status: null,
      error,
    });
  },
);

test("clears a successful peer snapshot after a later failed refresh", async () => {
  const fetcher = jest
    .fn()
    .mockResolvedValueOnce({ ok: true, json: async () => valid })
    .mockRejectedValueOnce("network down");
  let time = new Date("2026-11-26T12:00:00.000Z");
  const monitor = createPeerMonitor({
    peerUrl: "https://router-b.example/api/peer/status",
    peerToken: "secret",
    getLocalStatus: () => local,
    fetcher,
    now: () => time,
  });
  await monitor.check();
  time = new Date("2026-11-26T12:01:00.000Z");
  await monitor.check();
  expect(monitor.getRouters().routers[1]).toMatchObject({
    reachable: false,
    status: null,
    lastSuccessAt: "2026-11-26T12:00:00.000Z",
    dataAgeMs: 60_000,
    error: "Peer status request failed.",
  });
});

test.each([
  [
    "invalid JSON",
    async () => {
      throw new SyntaxError("invalid JSON");
    },
  ],
  ["invalid status data", async () => ({ health: null, metrics: {} })],
])("hides peer values after a refresh returns %s", async (_name, json) => {
  const fetcher = jest
    .fn()
    .mockResolvedValueOnce({ ok: true, json: async () => valid })
    .mockResolvedValueOnce({ ok: true, json });
  const monitor = createPeerMonitor({
    peerUrl: "https://router-b.example/api/peer/status",
    peerToken: "secret",
    getLocalStatus: () => local,
    fetcher,
  });

  await monitor.check();
  await monitor.check();

  expect(monitor.getRouters().routers[1]).toMatchObject({
    reachable: false,
    status: null,
    lastSuccessAt: expect.any(String),
    error: expect.any(String),
  });
});

test("schedules polling once and waits for an active request at shutdown", async () => {
  let poll;
  let release;
  const clearIntervalFn = jest.fn();
  const fetcher = jest.fn(
    () =>
      new Promise((resolve) => {
        release = resolve;
      }),
  );
  const monitor = createPeerMonitor({
    peerUrl: "https://router-b.example/api/peer/status",
    peerToken: "secret",
    getLocalStatus: () => local,
    fetcher,
    setIntervalFn: (callback, delay) => {
      poll = callback;
      return { unref: jest.fn(), delay };
    },
    clearIntervalFn,
  });
  monitor.start();
  monitor.start();
  poll();
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(poll).toEqual(expect.any(Function));
  const stopped = monitor.stop();
  const duplicateCheck = monitor.check();
  release({ ok: true, json: async () => valid });
  await Promise.all([stopped, duplicateCheck]);
  expect(clearIntervalFn).toHaveBeenCalledTimes(1);
  await createPeerMonitor({ getLocalStatus: () => local }).stop();
});
