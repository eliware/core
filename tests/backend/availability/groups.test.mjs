import { expect, test } from "@jest/globals";
import groups from "../../../src/backend/availability/groups.mjs";
import fixture from "../../../test-fixtures/credentials.mjs";
test("reports only allowed local evidence and never includes credentials", () => {
  const { fs, records } = fixture();
  const load = () => ({ groups: [{ id: "edge" }, { id: "lan" }] });
  const report = () => groups(fs, 50000, load, () => 10);
  expect(report().secretState).toBe("unavailable");
  expect(groups(fs, 1).incomplete).toBe(true);
  const put = (file, value) => records.set(file, JSON.stringify(value));
  const base = "/etc/eliware/core/";
  put(base + "secret-state.json", { complete: true, digest: "private" });
  put(base + "secret-policy.json", { files: ["environment"] });
  records.set(base + "router.env", "private");
  put("/run/vrrp.pid", 22);
  put("/run/core-election-edge.22.json", { signature: "[0,0,1]", since: 8000, last: 9500 });
  put("/run/core-transition-edge.json", {
    state: "active",
    timestamp: 49000,
    replication: { lastReceive: 49000, ready: true },
  });
  put(base + "probe-times.json", []);
  const event = {
    transitionId: "a".repeat(36),
    cause: "backup",
    startedAt: 10,
    finishedAt: 12,
    steps: [],
  };
  put(base + "events-edge.json", [event, { ...event, finishedAt: 14 }]);
  const data = report();
  expect(data.recent[0].finishedAt).toBe(14);
  expect(data.groups[0]).toMatchObject({
    ready: true,
    role: "active",
    syncAgeMs: 1000,
    replication: "ready",
  });
  expect(data.secretsAvailable).toBe(true);
  expect(JSON.stringify(data)).not.toContain("private");
  put(base + "secret-state.json", { complete: false });
  expect(report().secretState).toBe("incomplete");
  expect(groups(fs, 90000, load).groups[0].replication).toBe("degraded");
});
