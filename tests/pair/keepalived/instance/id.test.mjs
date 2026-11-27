import { expect, test } from "@jest/globals";
import readInstanceId from "../../../../src/pair/keepalived/instance/id.mjs";

test("reads one virtual router ID and rejects missing or duplicate values", () => {
  expect(readInstanceId("virtual_router_id 42")).toBe("42");
  expect(readInstanceId("virtual_router_id 42 virtual_router_id 43")).toBeUndefined();
  expect(readInstanceId("priority 42")).toBeUndefined();
});
