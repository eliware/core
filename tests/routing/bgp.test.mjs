import { expect, test } from "@jest/globals";
import bgp from "../../src/routing/bgp.mjs";
import setup from "../../test-fixtures/routing.mjs";
test("reads session state, required prefixes and next hops", () => {
  const s = setup();
  const gate = bgp(s.config, s.run);
  expect(gate.read().reports[0]).toMatchObject({
    session: true,
    live: true,
    received: true,
    other: true,
    advertised: false,
    fallback: true,
  });
  s.fault = true;
  s.peer.receive = { "203.0.113.2/32": "192.0.2.99" };
  expect(gate.read().reports[0]).toMatchObject({ live: false, received: false });
  s.peer.bfd = false;
  s.down = true;
  expect(gate.read().reports[0]).toEqual({ index: 0, session: false, live: true });
});
test("refuses changed rules, extra peers, concurrent edits and failed changes", () => {
  const s = setup();
  for (const replace of [
    "remote-as",
    "prefix-list CORE-TUNNEL out",
    "permit any",
    "network ",
    "neighbor 192.0.2.2 prefix-list",
    "neighbor 192.0.2.2 remote-as",
  ]) {
    expect(() => bgp(s.config, (...args) => s.run(...args).replace(replace, "wrong"))).toThrow();
  }
  const gate = bgp(s.config, s.run);
  s.enabled = true;
  expect(() => gate.set(true)).toThrow();
  s.enabled = false;
  const unchanged = bgp(s.config, (...args) =>
    args.includes("configure terminal") ? "" : s.run(...args),
  );
  expect(() => unchanged.set(true)).toThrow();
});
