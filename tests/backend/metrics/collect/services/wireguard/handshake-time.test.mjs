import { expect, test } from "@jest/globals";
import getHandshakeTime from "../../../../../../src/backend/metrics/collect/services/wireguard/handshake-time.mjs";

test("converts a handshake age to an ISO timestamp", () => {
  expect(getHandshakeTime(60, Date.parse("2026-11-26T12:01:00.000Z"))).toBe(
    "2026-11-26T12:00:00.000Z",
  );
});

test.each([null, 0])("returns no timestamp for handshake value %s", (seconds) => {
  expect(getHandshakeTime(seconds, Date.parse("2026-11-26T12:01:00.000Z"))).toBeNull();
});
