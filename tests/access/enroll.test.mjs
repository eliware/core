import { expect, test, jest } from "@jest/globals";
import enroll from "../../src/access/enroll.mjs";
import fixture from "../../test-fixtures/access.mjs";
test("requires an independent router and origin before writing", () => {
  const { target } = fixture();
  const options = { cwd: "/router", write: jest.fn() };
  const save = jest.fn(() => "digest");
  const setup = (args) => enroll(args, options, { inspect: () => target, save });
  expect(enroll([], options)).toBe(2);
  expect(setup([target.router, "https://wrong.example"])).toBe(1);
  expect(save).not.toHaveBeenCalled();
  expect(setup([target.router, target.origin])).toBe(0);
  expect(save).toHaveBeenCalledTimes(1);
});
test("prevents credential exposure through debug logs", () => {
  const previous = process.env.NODE_DEBUG;
  try {
    process.env.NODE_DEBUG = "child_process";
    expect(enroll(["router-a", "https://router-a.example"], { write: jest.fn() })).toBe(1);
  } finally {
    if (previous === undefined) delete process.env.NODE_DEBUG;
    else process.env.NODE_DEBUG = previous;
  }
});
