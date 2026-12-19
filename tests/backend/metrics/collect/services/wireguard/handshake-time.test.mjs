import { expect, test } from "@jest/globals";
import getHandshakeTime from "../../../../../../src/backend/metrics/collect/services/wireguard/handshake-time.mjs";

test("converts a Unix handshake timestamp to ISO", () => {
  expect(getHandshakeTime(Date.parse("2026-11-26T12:00:00.000Z") / 1000)).toBe(
    "2026-11-26T12:00:00.000Z",
  );
});

test.each([null, 0, Number.MAX_SAFE_INTEGER])(
  "returns no timestamp for handshake value %s",
  (seconds) => {
    expect(getHandshakeTime(seconds)).toBeNull();
  },
);
