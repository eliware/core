import { expect, test } from "@jest/globals";
import normalizeRouterId from "../../../../src/pair/normalizers/keepalived/router-id.mjs";

test("normalizes router IDs", () => {
  expect(normalizeRouterId("  router_id core1\n")).toBe("    router_id <router>\n");
});
