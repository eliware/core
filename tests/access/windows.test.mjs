import { test, expect, jest } from "@jest/globals";
import protect from "../../src/access/windows.mjs";
test("keeps the raw token out of PowerShell arguments", () => {
  const run = jest.fn(() => "protected");
  expect(protect(run, "synthetic", true)).toBe("protected");
  expect(run.mock.calls[0][1].join()).not.toContain("synthetic");
  run.mockReturnValue(Buffer.from("synthetic").toString("base64"));
  expect(protect(run, "protected", false)).toBe("synthetic");
});
