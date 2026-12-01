import { expect, test } from "@jest/globals";
import { apiExampleSchema } from "../../../src/backend/api-example/schema.mjs";

test("composes parameter, query, and body schemas", () => {
  expect(Object.keys(apiExampleSchema)).toEqual(["params", "querystring", "body"]);
});
