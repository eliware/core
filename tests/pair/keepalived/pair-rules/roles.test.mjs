import { expect, test } from "@jest/globals";
import validateRoles from "../../../../src/pair/keepalived/pair-rules/roles.mjs";

test("requires one MASTER and one BACKUP role", () => {
  expect(validateRoles("VI", { state: "MASTER" }, { state: "BACKUP" })).toEqual([]);
  expect(validateRoles("VI", { state: "MASTER" }, { state: "MASTER" })).toEqual([
    "Keepalived VI must have one MASTER and one BACKUP.",
  ]);
});
