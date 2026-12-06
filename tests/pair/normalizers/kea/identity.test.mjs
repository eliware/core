import { expect, test } from "@jest/globals";
import normalizeKeaIdentity from "../../../../src/pair/normalizers/kea/identity.mjs";

test("normalizes the local Kea server identity", () => {
  const highAvailability = { "this-server-name": "core1" };
  normalizeKeaIdentity(highAvailability);
  expect(highAvailability["this-server-name"]).toBe("<local-server>");
});
