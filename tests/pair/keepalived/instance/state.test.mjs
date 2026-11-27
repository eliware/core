import { expect, test } from "@jest/globals";
import readInstanceState from "../../../../src/pair/keepalived/instance/state.mjs";

test("reads one valid state and rejects duplicates or invalid values", () => {
  expect(readInstanceState("state MASTER")).toBe("MASTER");
  expect(readInstanceState("state MASTER state BACKUP")).toBeUndefined();
  expect(readInstanceState("state FAULT")).toBeUndefined();
});
