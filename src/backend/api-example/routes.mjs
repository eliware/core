import createApiExampleResponse from "./response.mjs";
import { apiExampleSchema } from "./schema.mjs";
import apiExampleResponseSchema from "./response-schema.mjs";

export default function registerApiExampleRoutes(server) {
  server.post(
    "/api/examples/:exampleId",
    { schema: { ...apiExampleSchema, response: apiExampleResponseSchema } },
    (request, reply) => reply.send(createApiExampleResponse(request)),
  );
}
