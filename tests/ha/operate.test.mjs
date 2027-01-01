import { expect, test } from "@jest/globals";
import pair from "../../test-fixtures/ha.mjs";
import journal from "../../src/ha/journal.mjs";
test("rejects conflicting, stale and unavailable peer reports before the hold", async () => {
  for (const change of [
    (s) => (s.peer.version = 2),
    (s) => (s.peer.peer = "wrong"),
    (s) => (s.peer.router = "wrong"),
    (s) => (s.peer.fingerprint = "other"),
    (s) => (s.peer.time = -30000),
    (s) => (s.peer.time = null),
    (s) => (s.peer.groups = []),
    (s) => (s.peer.groups[0].id = "wrong"),
    (s) => (s.peer.groups[0].ready = false),
    (s) => (s.peer.groups[0].owner = "all"),
    (s) => (s.local.groups[0].owner = "partial"),
    (s) => (s.peer.phase = "checking"),
    (s) => (s.peer.failures = ["unit"]),
    (s) => (s.peer.failures = ["default-route"]),
    (s) =>
      (s.options.remote = () => {
        throw new Error("secret");
      }),
  ]) {
    const s = pair();
    change(s);
    expect((await s.call("check")).ok).toBe(false);
    expect((await s.call("enter")).ok).toBe(false);
    expect(s.state.phase).toBe("normal");
    expect(JSON.stringify(s.state)).not.toContain("secret");
  }
});
test("resumes an interrupted transfer and requires two successful samples", async () => {
  const s = pair();
  expect(await s.call("status")).toEqual(s.local);
  expect((await s.call("check")).ok).toBe(true);
  expect((await s.call("verify")).ok).toBe(false);
  let calls = 0;
  s.options.remote = () => {
    if (++calls === 2) throw new Error();
    return s.peer;
  };
  expect((await s.call("switchover")).ok).toBe(false);
  s.options.state = journal(s.fs);
  expect(s.options.state.phase).toBe("held");
  expect((await s.call("verify")).safeToStop).toBe(false);
  s.transfer();
  s.peer.failures = ["tunnel-forwarding"];
  expect((await s.call("verify")).safeToStop).toBe(false);
  s.peer.failures = [];
  expect((await s.call("verify")).safeToStop).toBe(false);
  s.options.wait = () => {
    s.peer.time++;
  };
  expect((await s.call("enter")).safeToStop).toBe(true);
  expect((await s.call("verify")).safeToStop).toBe(true);
  s.local.groups[0].ready = false;
  expect((await s.call("exit")).ok).toBe(false);
  s.local.groups[0].ready = true;
  s.peer.phase = "held";
  expect((await s.call("exit")).ok).toBe(false);
  s.peer.phase = "normal";
  expect((await s.call("exit")).ok).toBe(true);
  expect((await s.call("exit")).ok).toBe(true);
  expect((await s.call("history")).history.at(-1).phase).toBe("normal");
});
test("cancels before release and refuses an unstable last sample", async () => {
  const s = pair();
  s.state.save("checking", {});
  expect((await s.call("exit")).ok).toBe(true);
  expect(s.state.phase).toBe("normal");
  let attempts = 0;
  s.options.wait = () => {
    s.peer.time++;
    if (++attempts === 11) s.transfer();
  };
  expect((await s.call("enter")).safeToStop).toBe(false);
  delete s.options.wait;
  delete s.options.now;
  await expect(s.call("unknown")).rejects.toThrow();
});
