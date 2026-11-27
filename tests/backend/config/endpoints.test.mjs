import { expect, test } from "@jest/globals";
import parseEndpoints from "../../../src/backend/config/endpoints.mjs";

test("accepts different dashboard and webhook endpoints", () => {
  expect(parseEndpoints(9300, 9301)).toEqual({ tcpEndpoint: 9300, webhookEndpoint: 9301 });
});

test("rejects the same dashboard and webhook endpoint", () => {
  expect(() => parseEndpoints(9300, 9300)).toThrow(
    "PORT and WEBHOOK_PORT must use different TCP endpoints.",
  );
});
