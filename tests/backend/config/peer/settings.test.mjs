import { expect, test } from "@jest/globals";
import parsePeerRuntimeSettings from "../../../../src/backend/config/peer/settings.mjs";

test("uses the default router name and polling interval", () => {
  expect(parsePeerRuntimeSettings({})).toEqual({
    routerName: "Core router",
    peerPollIntervalMs: 45_000,
  });
});

test("accepts configured router names and polling intervals", () => {
  expect(parsePeerRuntimeSettings({ routerName: "Router B", peerPollIntervalMs: "15000" })).toEqual(
    {
      routerName: "Router B",
      peerPollIntervalMs: 15_000,
    },
  );
});

test.each(["1000", "300001", "1.5", "invalid"])("rejects polling interval %s", (value) => {
  expect(() => parsePeerRuntimeSettings({ peerPollIntervalMs: value })).toThrow(
    "integer from 5000 through 300000",
  );
});
