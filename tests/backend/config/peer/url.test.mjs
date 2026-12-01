import { expect, test } from "@jest/globals";
import parsePeerUrl from "../../../../src/backend/config/peer/url.mjs";

test("parses a peer URL into its standard URL fields", () => {
  const parsed = parsePeerUrl("https://router.example:9443/api/peer/status?check=1");

  expect(parsed.protocol).toBe("https:");
  expect(parsed.hostname).toBe("router.example");
  expect(parsed.port).toBe("9443");
  expect(parsed.pathname).toBe("/api/peer/status");
  expect(parsed.searchParams.get("check")).toBe("1");
});

test("rejects values that are not valid URLs", () => {
  expect(() => parsePeerUrl("not a URL")).toThrow("Invalid URL");
});
