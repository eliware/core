import { apiExampleSchema } from "./schema.mjs";
import apiExampleResponseSchema from "./response-schema.mjs";

export default function registerApiExamplePostRoute(server, handler) {
  server.post(
    "/api/examples/:exampleId",
    { schema: { ...apiExampleSchema, response: apiExampleResponseSchema } },
    handler,
  );
}
