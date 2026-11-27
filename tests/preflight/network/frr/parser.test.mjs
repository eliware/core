import { expect, test } from "@jest/globals";
import parseFrrConfiguration from "../../../../src/preflight/network/frr/parser.mjs";

test("parses BGP sections, router IDs, neighbors, and networks", () => {
  expect(
    parseFrrConfiguration(
      "router bgp 65001\nbgp router-id 10.0.0.1\nneighbor 10.0.0.2 remote-as 65002\naddress-family ipv4 unicast\nneighbor 10.0.0.2 weight 10\nexit-address-family\nnetwork 192.0.2.0/24\n",
    ),
  ).toMatchObject({
    bgp: true,
    routerIdPresent: true,
    neighborCount: 1,
    statements: [
      { type: "router", asn: "65001", duplicate: false },
      { type: "router-id", address: "10.0.0.1" },
      { type: "neighbor", address: "10.0.0.2", command: "remote-as", value: "65002" },
      { type: "address-family" },
      { type: "neighbor", addressFamily: true, command: "weight", value: "10" },
      { type: "exit-address-family" },
      { type: "network", value: "network 192.0.2.0/24" },
    ],
  });
});
