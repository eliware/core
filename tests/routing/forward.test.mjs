import { expect, test } from "@jest/globals";
import forward from "../../src/routing/forward.mjs";
import setup from "../../test-fixtures/routing.mjs";
test("requires both directions, the exact kernel route and a recent handshake", () => {
  const s = setup();
  expect(forward(s.config, s.run, s.now).ready).toBe(true);
  for (const changes of [
    { stamp: 1 },
    { stamp: 2000000000 },
    { allowed: "wrong" },
    { blocked: true },
    { out: { dev: "eth0" } },
    { routes: [] },
    { routes: [{ dev: "eth0" }] },
    { routes: [{ dev: "wg0", gateway: "other" }] },
    { forwarding: "0" },
    { back: { dev: "wg0" } },
    { back: { dev: "eth0", gateway: "other" } },
  ]) {
    const h = Object.assign(setup(), changes);
    expect(forward(h.config, h.run, h.now).ready).toBe(false);
  }
});
test("distinguishes the peer path from an incorrect next hop", () => {
  const s = setup();
  s.backup = true;
  s.out = { dev: "eth0", gateway: s.address };
  expect(forward(s.config, s.run, s.now).path).toBe("peer");
  s.out.gateway = "192.0.2.20";
  expect(forward(s.config, s.run, s.now).path).toBe("missing");
});
