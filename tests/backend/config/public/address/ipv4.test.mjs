import { expect, test } from "@jest/globals";
import isPublicIpv4 from "../../../../../src/backend/config/public/address/ipv4.mjs";

test.each([
  "0.1.2.3",
  "10.1.2.3",
  "127.0.0.1",
  "100.64.0.1",
  "169.254.1.1",
  "172.16.0.1",
  "192.168.1.1",
  "192.0.2.1",
  "192.88.99.1",
  "198.18.0.1",
  "198.19.0.1",
  "198.51.100.1",
  "203.0.113.1",
  "224.0.0.1",
])("rejects non-public IPv4 address %s", (address) => {
  expect(isPublicIpv4(address)).toBe(false);
});

test.each([
  "8.8.8.8",
  "8.168.1.1",
  "8.88.99.1",
  "100.128.0.1",
  "172.32.0.1",
  "192.0.0.9",
  "192.0.0.10",
  "192.0.1.1",
  "192.88.98.1",
  "198.51.99.1",
  "203.0.112.1",
])("accepts public IPv4 address %s", (address) => expect(isPublicIpv4(address)).toBe(true));
