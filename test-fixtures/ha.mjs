import site from "./transition.mjs";
import journal from "../src/ha/journal.mjs";
import operate from "../src/ha/operate.mjs";
export default function pair() {
  const s = site();
  const state = journal(s.fs);
  const local = {
    version: 1,
    router: "lab-a",
    peer: "lab-b",
    phase: "normal",
    groups: [{ id: "edge", owner: "all", ready: true }],
    failures: [],
    fingerprint: "config",
    time: 1000,
  };
  const peer = {
    ...local,
    router: "lab-b",
    peer: "lab-a",
    groups: [{ id: "edge", owner: "none", ready: true }],
  };
  const transfer = () => {
    local.groups[0].owner = "none";
    peer.groups[0].owner = "all";
  };
  const options = {
    local: async () => local,
    remote: async () => peer,
    now: () => 1000,
    wait: async () => {},
    state,
  };
  return { ...s, state, local, peer, transfer, options, call: (op) => operate(op, options) };
}
