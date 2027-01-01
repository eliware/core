import { EventEmitter } from "node:events";
import { test, expect, jest } from "@jest/globals";
import request from "../../src/access/request.mjs";
import fixture from "../../test-fixtures/access.mjs";
const { target, token } = fixture();
function setup(code, body) {
  const req = new EventEmitter();
  const res = new EventEmitter();
  req.setTimeout = jest.fn();
  req.destroy = res.destroy = (error) => req.emit("error", error);
  const send = jest.fn((url, options, done) => {
    req.end = (payload) => {
      expect(payload).not.toContain(token);
      res.statusCode = code;
      done(res);
      res.emit("data", Buffer.from(body));
      res.emit("end");
    };
    return req;
  });
  return { send, req, result: request(target, "read", token, send) };
}
test("requires HTTPS verification and projects the verified response", async () => {
  const expected = { ok: true, router: target.router, revision: target.revision, scope: "read" };
  const { send, result } = setup(200, JSON.stringify({ ...expected, private: token }));
  expect(await result).toEqual(expected);
  expect(send.mock.calls[0][1].rejectUnauthorized).toBe(true);
  for (const code of [301, 302, 307, 308, 403, 409]) {
    const attempt = setup(code, "");
    expect(await attempt.result).toHaveProperty("error");
    expect(attempt.send).toHaveBeenCalledTimes(1);
  }
  await expect(setup(200, "{}").result).rejects.toThrow("Invalid");
  await expect(setup(200, "x".repeat(4100)).result).rejects.toThrow("Large");
});
test("fails on timeout or certificate errors", async () => {
  for (const timeout of [true, false]) {
    const req = new EventEmitter();
    req.setTimeout = (_, callback) => {
      req.timeout = callback;
    };
    req.destroy = (error) => req.emit("error", error);
    req.end = () => (timeout ? req.timeout() : req.emit("error", new Error("certificate")));
    await expect(request(target, "read", token, () => req)).rejects.toThrow();
  }
});
test("rejects an invalid origin before a connection", async () => {
  await expect(
    request({ ...target, origin: "http://invalid.example" }, "read", token),
  ).rejects.toThrow();
});
