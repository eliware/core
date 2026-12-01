export default {
  type: "object",
  properties: { exampleId: { type: "string", pattern: "^[a-z0-9-]{1,40}$" } },
  required: ["exampleId"],
  additionalProperties: false,
};
