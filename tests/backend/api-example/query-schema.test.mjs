import { expect, test } from "@jest/globals";
import schema from "../../../src/backend/api-example/query-schema.mjs";

test("allows only the optional bounded source query", () => {
  expect(schema.properties.source).toMatchObject({ type: "string", minLength: 1, maxLength: 40 });
  expect(schema.additionalProperties).toBe(false);
});
