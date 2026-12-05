import { expect, test } from "@jest/globals";
import isValidWireGuardAllowedIPs from "../../../../../../../../src/backend/metrics/collect/services/wireguard/peer/validation/allowed-ips.mjs";

test.each([
  ["(none)", true],
  ["", false],
  ["10.0.0.2/32", true],
  ["fd00::2/128", true],
  ["bad/32", false],
  ["10.0.0.2/99", false],
  ["10.0.0.2", false],
  ["10.0.0.2/32/extra", false],
  ["10.0.0.2/32,bad", false],
])("validates allowed IPs %s", (value, valid) => {
  expect(isValidWireGuardAllowedIPs(value)).toBe(valid);
});
