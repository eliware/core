import { expect, test } from "@jest/globals";
import normalizeFrr from "../../../src/pair/normalizers/frr.mjs";

test("coordinates FRR normalizers only for the FRR configuration", () => {
  const input = [
    "hostname core1.example",
    "router bgp 65001",
    " bgp router-id 10.0.0.1",
    " neighbor 10.0.0.2 remote-as 65002",
    " neighbor 10.0.0.101 weight 180",
  ].join("\n");
  expect(normalizeFrr("etc/frr/frr.conf", input, { peer: { ip: "10.0.0.2" } })).toBe(
    [
      "hostname <router>",
      "router bgp <local-as>",
      " bgp router-id <local-address>",
      " neighbor <peer-address> remote-as <peer-as>",
      " neighbor 10.0.0.101 weight <ha-weight>",
    ].join("\n"),
  );
  expect(normalizeFrr("other.conf", input)).toBe(input);
});
