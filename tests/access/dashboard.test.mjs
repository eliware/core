import { EventEmitter } from "node:events";
import { expect, test, jest } from "@jest/globals";
import dashboard from "../../src/access/dashboard.mjs";
import fixture from "../../test-fixtures/dashboard.mjs";
const target = { ...fixture(), origin: "https://core1.example" };
function get(code, body) {
  const send = jest.fn((url, options, done) => {
    const req = new EventEmitter();
    const res = new EventEmitter();
    res.statusCode = code;
    res.destroy = (error) => {
      if (error) res.emit("error", error);
    };
    done(res);
    res.emit("data", Buffer.from(body));
    res.emit("end");
    return req;
  });
  const result = dashboard(target, "synthetic", send);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0][0]).toBe("https://core1.example/api/status");
  expect(send.mock.calls[0][1]).toMatchObject({
    rejectUnauthorized: true,
    headers: { "x-core-router": "core1", "x-core-revision": target.revision },
  });
  return result;
}
test("checks identity, revision and read permission on a single GET", async () => {
  expect(await get(200, JSON.stringify(fixture()))).toEqual({ value: fixture() });
  for (const body of [
    "invalid",
    JSON.stringify(fixture("core2")),
    JSON.stringify({ ...fixture(), extra: "synthetic" }),
    JSON.stringify({ ...fixture(), revision: "b".repeat(40) }),
  ])
    expect(await get(200, body)).toEqual({ error: "invalid" });
  for (const [code, error] of [
    [403, "denied"],
    [409, "stale"],
    [302, "unavailable"],
  ])
    expect(await get(code, "")).toEqual({ error });
  await expect(get(200, "a".repeat(8388609))).rejects.toThrow("large");
  await expect(
    dashboard({ ...target, origin: "http://invalid.example" }, "test"),
  ).rejects.toThrow();
});
