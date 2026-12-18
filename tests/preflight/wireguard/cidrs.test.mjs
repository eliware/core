import { expect, jest, test } from "@jest/globals";
import validateCidrs from "../../../src/preflight/wireguard/cidrs.mjs";

test("checks IPv4 and IPv6 prefix bounds for each address", () => {
  const fail = jest.fn();
  validateCidrs("AllowedIPs", "192.0.2.0/32, 2001:db8::/128", fail);
  expect(fail).not.toHaveBeenCalled();
  validateCidrs("AllowedIPs", "192.0.2.0/33, 2001:db8::/129, bad/1, 192.0.2.0/1/2", fail);
  expect(fail).toHaveBeenCalledTimes(4);
  validateCidrs("AllowedIPs", "192.0.2.1", fail);
  expect(fail).toHaveBeenCalledTimes(5);
  expect(fail).toHaveBeenCalledWith("AllowedIPs contains an invalid network prefix");
});

test("rejects missing, nondecimal, and repeated prefixes", () => {
  const fail = jest.fn();
  validateCidrs("AllowedIPs", "192.0.2.1/, 192.0.2.1/24/, 192.0.2.1/0x18, ::1/1/2", fail);
  expect(fail).toHaveBeenCalledTimes(4);
});
