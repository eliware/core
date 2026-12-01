import { expect, test } from "@jest/globals";
import validateWebhookConfiguration from "../../../src/backend/webhook/configuration.mjs";

test("requires an enabled webhook and a secret", () => {
  expect(validateWebhookConfiguration()).toMatchObject({ status: 503 });
  expect(validateWebhookConfiguration({ secret: "secret", enabled: false })).toMatchObject({
    status: 503,
  });
});

test("accepts an enabled webhook with a secret", () => {
  expect(validateWebhookConfiguration({ secret: "secret" })).toBeNull();
});
