import { expect, jest, test } from "@jest/globals";
import audit from "../../src/backend/audit.mjs";
import register from "../../src/backend/audit-output.mjs";
test("records only the operation fields", () => {
  const log = jest.fn();
  const stop = register(log);
  try {
    audit("peer", "read", "status", "denied", "private");
    expect(JSON.parse(log.mock.calls[0][0])).toEqual({
      event: "core.operation",
      operationId: expect.any(String),
      caller: "peer",
      operation: "read",
      target: "status",
      result: "denied",
    });
  } finally {
    stop();
  }
});
