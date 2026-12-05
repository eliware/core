import { expect, jest, test } from "@jest/globals";
import registerApiExamplePostRoute from "../../../src/backend/api-example/route-registration.mjs";
import { apiExampleSchema } from "../../../src/backend/api-example/schema.mjs";
import apiExampleResponseSchema from "../../../src/backend/api-example/response-schema.mjs";

test("registers the API route with its request and response schemas", () => {
  const server = { post: jest.fn() };
  const handler = jest.fn();
  registerApiExamplePostRoute(server, handler);
  expect(server.post).toHaveBeenCalledWith(
    "/api/examples/:exampleId",
    { schema: { ...apiExampleSchema, response: apiExampleResponseSchema } },
    handler,
  );
});
