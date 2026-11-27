import { expect, test } from "@jest/globals";
import validateControlAgentService from "../../../src/preflight/kea/control-agent.mjs";

test("accepts a valid control-agent port and socket configuration", () => {
  expect(validateControlAgentService({ "http-port": 8001, "control-sockets": {} })).toEqual([]);
});

test.each([
  { "http-port": 90000, "control-sockets": {} },
  { "http-port": 8001 },
  { "http-port": 1.5, "control-sockets": {} },
])("rejects invalid control-agent settings %p", (body) => {
  expect(validateControlAgentService(body)).toEqual([
    "http-port and control-sockets are required and valid",
  ]);
});
