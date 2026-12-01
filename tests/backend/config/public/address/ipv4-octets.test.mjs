import { expect, test } from "@jest/globals";
import parseIpv4Octets from "../../../../../src/backend/config/public/address/ipv4-octets.mjs";

test("parses IPv4 address octets as numbers", () => {
  expect(parseIpv4Octets("192.0.2.1")).toEqual([192, 0, 2, 1]);
});
