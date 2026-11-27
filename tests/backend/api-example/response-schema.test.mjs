import { expect, test } from "@jest/globals";
import responseSchema from "../../../src/backend/api-example/response-schema.mjs";

test("defines the example response contract", () => {
  expect(responseSchema[200].required).toEqual(["id", "name"]);
  expect(responseSchema[200].additionalProperties).toBe(false);
});
