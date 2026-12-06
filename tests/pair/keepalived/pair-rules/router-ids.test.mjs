import { expect, test } from "@jest/globals";
import validateRouterIds from "../../../../src/pair/keepalived/pair-rules/router-ids.mjs";

test("requires unique router IDs", () => {
  expect(validateRouterIds({ routerId: "a" }, { routerId: "b" })).toEqual([]);
  expect(validateRouterIds({ routerId: "a" }, { routerId: "a" })).toEqual([
    "Keepalived router IDs must differ.",
  ]);
});
