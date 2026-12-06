import { expect, test } from "@jest/globals";
import normalizePriority from "../../../../src/pair/normalizers/keepalived/priority.mjs";

test("normalizes numeric priorities", () => {
  expect(normalizePriority("  priority 101\n")).toBe("    priority <priority>\n");
});
