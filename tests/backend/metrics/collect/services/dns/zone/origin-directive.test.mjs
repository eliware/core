import { expect, test } from "@jest/globals";
import processDnsOriginDirective from "../../../../../../../src/backend/metrics/collect/services/dns/zone/origin-directive.mjs";

test("updates origin only for the ORIGIN directive", () => {
  expect(processDnsOriginDirective("$ORIGIN example.test.", "old.test.")).toEqual({
    origin: "example.test.",
    isDirective: true,
  });
  expect(processDnsOriginDirective("$TTL 300", "example.test.")).toEqual({
    origin: "example.test.",
    isDirective: true,
  });
  expect(processDnsOriginDirective("www IN A 192.0.2.1", "example.test.")).toEqual({
    origin: "example.test.",
    isDirective: false,
  });
});
