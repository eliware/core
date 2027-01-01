import { expect, jest, test } from "@jest/globals";
import audit from "../../src/backend/audit.mjs";
import register from "../../src/backend/audit-output.mjs";
test("detaches the audit output when the caller stops", () => {
  const log = jest.fn();
  const stop = register(log);
  stop();
  audit("local", "reload", "frr.service", "failed");
  expect(log).not.toHaveBeenCalled();
});
