import { expect, test } from "@jest/globals";
import isValidWireGuardPeerPort from "../../../../../../../src/backend/metrics/collect/services/wireguard/peer/port.mjs";

test.each([
  ["1", true],
  ["65535", true],
  ["0", false],
  ["65536", false],
  ["bad", false],
  ["1.5", false],
])("validates a WireGuard peer port %s", (port, valid) => {
  expect(isValidWireGuardPeerPort(port)).toBe(valid);
});
