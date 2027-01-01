import { expect, test, jest } from "@jest/globals";
import target from "../../src/access/target.mjs";
import fixture from "../../test-fixtures/access.mjs";
test("reads only committed metadata from a canonical checkout", () => {
  const { target: expected } = fixture();
  const io = { realpathSync: (p) => p, lstatSync: () => ({ isDirectory: () => true }) };
  const run = jest.fn();
  const inspect = (data, revision = expected.revision) => {
    run.mockReturnValueOnce(revision);
    if (data) run.mockReturnValueOnce(data);
    return target("/router", { io, run });
  };
  const { router, origin } = expected;
  expect(inspect(JSON.stringify({ router, origin }))).toEqual(expected);
  expect(run.mock.calls[1][1].at(-1)).toBe(expected.revision + ":core-api.json");
  expect(() => inspect(null, "bad")).toThrow("revision");
  for (const value of [
    "http://a",
    "https://a/path",
    "https://user@a",
    "https://a/",
    "https://a#fragment",
  ])
    expect(() => inspect(JSON.stringify({ router, origin: value }))).toThrow();
  expect(() => inspect('{"router":"a","router":"b","origin":"https://a"}')).toThrow();
  io.realpathSync = () => "/outside";
  expect(() => target("/router", { io, run })).toThrow("checkout");
  expect(() => target("/not-a-real-router-48")).toThrow();
});
