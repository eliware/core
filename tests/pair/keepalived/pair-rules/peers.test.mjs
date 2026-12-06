import { expect, test } from "@jest/globals";
import validatePeers from "../../../../src/pair/keepalived/pair-rules/peers.mjs";

test("checks reciprocal peer and source addresses", () => {
  expect(validatePeers("VI", { source: "a", peer: "b" }, { source: "b", peer: "a" })).toEqual([]);
  expect(validatePeers("VI", { source: "a", peer: "b" }, { source: "c", peer: "a" })).toEqual([
    "Keepalived VI peer addresses must be reciprocal.",
  ]);
});
