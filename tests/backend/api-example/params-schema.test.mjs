import { expect, test } from "@jest/globals";
import schema from "../../../src/backend/api-example/params-schema.mjs";

test("requires a bounded lowercase example identifier", () => {
  expect(schema.required).toEqual(["exampleId"]);
  expect(schema.properties.exampleId.pattern).toBe("^[a-z0-9-]{1,40}$");
  expect(schema.additionalProperties).toBe(false);
});
