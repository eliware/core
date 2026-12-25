import { expect, test } from "@jest/globals";
import createPairRepo from "../../test-fixtures/core-pair.mjs";
import validateNetworkPair from "../../src/pair/network.mjs";

const core1 = createPairRepo("core1");
const core2 = createPairRepo("core2");
const node1 = { routerId: "10.0.0.1" };
const node2 = { routerId: "10.0.0.2" };

test("checks reciprocal conntrack peers and router prefix scripts", () => {
  expect(
    validateNetworkPair(
      node1,
      node2,
      core1["etc/conntrackd/conntrackd.conf"],
      core2["etc/conntrackd/conntrackd.conf"],
      core1["scripts/frr-connected-prefix.sh"],
      core2["scripts/frr-connected-prefix.sh"],
    ),
  ).toEqual([]);
});

test("reports bad peer addresses and host prefixes", () => {
  const errors = validateNetworkPair(node1, node2, "bad", "bad", "address=bad", "address=bad");

  expect(errors).toContain("Conntrackd peer addresses must match the reciprocal FRR router IDs.");
  expect(errors).toContain(
    "FRR connected prefix on the first repository must use its local router ID.",
  );
  expect(errors).toContain(
    "FRR connected prefix on the second repository must use its local router ID.",
  );
});

test("uses empty default network files when inputs are omitted", () => {
  expect(validateNetworkPair(node1, node2).length).toBe(3);
});

test.each([
  [node1, node2],
  [node2, node1],
])("accepts Node.js helpers in both directions", (first, second) => {
  const left = createPairRepo("core1");
  const right = createPairRepo("core2");
  const firstFiles = first.routerId === node1.routerId ? left : right;
  const secondFiles = firstFiles === left ? right : left;
  expect(
    validateNetworkPair(
      first,
      second,
      firstFiles["etc/conntrackd/conntrackd.conf"],
      secondFiles["etc/conntrackd/conntrackd.conf"],
      "",
      "",
      firstFiles["scripts/frr-connected-prefix.mjs"],
      secondFiles["scripts/frr-connected-prefix.mjs"],
      firstFiles["src/frr-connected-prefix.mjs"],
      secondFiles["src/frr-connected-prefix.mjs"],
    ),
  ).toEqual([]);
});

test("reports missing helpers and preserves mixed Bash and Node.js pairs", () => {
  const left = createPairRepo("core1");
  const right = createPairRepo("core2");
  const args = [
    node1,
    node2,
    left["etc/conntrackd/conntrackd.conf"],
    right["etc/conntrackd/conntrackd.conf"],
    left["scripts/frr-connected-prefix.sh"],
    "",
    "",
    right["scripts/frr-connected-prefix.mjs"],
    "",
    right["src/frr-connected-prefix.mjs"],
  ];
  expect(validateNetworkPair(...args)).toEqual([]);
  expect(validateNetworkPair(...args.slice(0, 6))).toContain(
    "FRR connected prefix helper is missing or invalid in the second repository.",
  );
});

test("reports invalid router IDs and conflicting addresses separately", () => {
  const left = createPairRepo("core1");
  const right = createPairRepo("core2");
  const invalidId = validateNetworkPair(
    { routerId: "invalid" },
    node2,
    left["etc/conntrackd/conntrackd.conf"],
    right["etc/conntrackd/conntrackd.conf"],
    left["scripts/frr-connected-prefix.sh"],
    right["scripts/frr-connected-prefix.sh"],
  );
  expect(invalidId).toContain("FRR router ID in the first repository is invalid.");
  const conflicting = validateNetworkPair(
    node1,
    node2,
    left["etc/conntrackd/conntrackd.conf"],
    right["etc/conntrackd/conntrackd.conf"],
    'address="10.0.0.2/24"',
    right["scripts/frr-connected-prefix.sh"],
  );
  expect(conflicting).toContain(
    "FRR connected prefix on the first repository must use its local router ID.",
  );
});

test.each([
  ["", ""],
  ['import main from "../src/frr-connected-prefix.mjs";', ""],
  [
    'import main from "../src/frr-connected-prefix.mjs";\nmain(process.argv.slice(2), system());',
    "",
  ],
  [
    'import main from "../src/frr-connected-prefix.mjs";\nmain(process.argv.slice(2), system());',
    'readFileSync(new URL("../etc/frr/frr.conf", import.meta.url)',
  ],
])("rejects an incomplete Node.js helper", (launcher, helper) => {
  const left = createPairRepo("core1");
  const right = createPairRepo("core2");
  expect(
    validateNetworkPair(
      node1,
      node2,
      left["etc/conntrackd/conntrackd.conf"],
      right["etc/conntrackd/conntrackd.conf"],
      "",
      right["scripts/frr-connected-prefix.sh"],
      launcher,
      "",
      helper,
      "",
    ),
  ).toContain("FRR connected prefix helper is missing or invalid in the first repository.");
});
