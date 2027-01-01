import { expect, test, jest } from "@jest/globals";
import createWarning from "../../src/backend/warning.mjs";
test("limits identical warnings for five minutes and reports changes immediately", () => {
  let time = 0;
  const write = jest.fn();
  const warn = createWarning(write, () => time);
  warn("offline");
  time = 299999;
  warn("offline");
  time++;
  warn("offline");
  warn("failed");
  expect(write.mock.calls.flat()).toEqual(["offline", "offline", "failed"]);
});
