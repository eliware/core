import { expect, test } from "@jest/globals";
import sortKeaPeers from "../../../../src/pair/normalizers/kea/peers.mjs";

test("sorts Kea peers by name", () => {
  expect(sortKeaPeers([{ name: "core2" }, { name: "core1" }])).toEqual([
    { name: "core1" },
    { name: "core2" },
  ]);
});
