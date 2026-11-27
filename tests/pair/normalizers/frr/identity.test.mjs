import { expect, test } from "@jest/globals";
import normalizeFrrIdentity from "../../../../src/pair/normalizers/frr/identity.mjs";

test("normalizes router identity and local BGP values", () => {
  expect(
    normalizeFrrIdentity(
      ["hostname core1.example", "router bgp 65001", " bgp router-id 10.0.0.1"].join("\n"),
    ),
  ).toBe(
    ["hostname <router>", "router bgp <local-as>", " bgp router-id <local-address>"].join("\n"),
  );
});
