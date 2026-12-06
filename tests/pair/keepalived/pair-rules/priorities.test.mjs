import { expect, test } from "@jest/globals";
import validatePriorities from "../../../../src/pair/keepalived/pair-rules/priorities.mjs";

test("requires the MASTER priority to exceed the BACKUP priority", () => {
  expect(
    validatePriorities(
      "VI",
      { state: "MASTER", priority: 101 },
      { state: "BACKUP", priority: 100 },
    ),
  ).toEqual([]);
  expect(
    validatePriorities(
      "VI",
      { state: "MASTER", priority: 100 },
      { state: "BACKUP", priority: 101 },
    ),
  ).toEqual(["Keepalived VI MASTER priority must be higher."]);
});
