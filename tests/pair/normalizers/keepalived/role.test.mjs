import { expect, test } from "@jest/globals";
import normalizeRole from "../../../../src/pair/normalizers/keepalived/role.mjs";

test("normalizes MASTER and BACKUP roles", () => {
  expect(normalizeRole(" state MASTER\n state BACKUP\n")).toBe(
    "    state <role>\n    state <role>\n",
  );
});
