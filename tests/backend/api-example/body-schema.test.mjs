import { expect, test } from "@jest/globals";
import schema from "../../../src/backend/api-example/body-schema.mjs";

test("requires a bounded name and limits description length", () => {
  expect(schema.required).toEqual(["name"]);
  expect(schema.properties.name).toMatchObject({ type: "string", minLength: 1, maxLength: 80 });
  expect(schema.properties.description.maxLength).toBe(280);
  expect(schema.additionalProperties).toBe(false);
});
