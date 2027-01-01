import { test, expect } from "@jest/globals";
import snapshot from "../../src/cli/snapshot.mjs";
import fixture from "../../test-fixtures/dashboard.mjs";
test("matches dashboard data and keeps unavailable peer details", () => {
  const data = fixture();
  const result = snapshot(data);
  expect(result).toMatchObject({
    status: "healthy",
    health: data.health,
    metrics: data.metrics,
    routers: data.routers,
    deployment: data.deployment,
    ha: "Peer unavailable",
    drift: null,
  });
  expect(snapshot(data, "haproxy")).toMatchObject({
    health: data.health,
    metrics: data.metrics,
    routers: null,
  });
  expect(snapshot(data, "missing")).toEqual({ error: "component" });
  const partial = { ...data, health: null, metrics: null, routers: null };
  expect(snapshot(partial, "haproxy")).toMatchObject({
    status: "unknown",
    health: null,
    metrics: null,
  });
  expect(snapshot({ ...partial, drift: { count: 2 } }).drift).toEqual({ count: 2 });
  expect(snapshot({ ...data, deployment: null }).deployment).toBeNull();
});
test("rejects malformed dashboard sections", () => {
  for (const bad of [
    { observedAt: null },
    { catalog: {} },
    { health: {} },
    { metrics: {} },
    { deployment: {} },
    { routers: {} },
    { health: null, metrics: null, deployment: null, routers: null },
  ])
    expect(() => snapshot({ ...fixture(), ...bad })).toThrow();
});
