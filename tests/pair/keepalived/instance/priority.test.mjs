import { expect, test } from "@jest/globals";
import readInstancePriority from "../../../../src/pair/keepalived/instance/priority.mjs";

test("reads a unique priority value", () => {
  expect(readInstancePriority("priority 101")).toBe(101);
  expect(Number.isNaN(readInstancePriority("state MASTER"))).toBe(true);
  expect(Number.isNaN(readInstancePriority("priority 1 priority 2"))).toBe(true);
});
