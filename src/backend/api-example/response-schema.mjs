const apiExampleResponseSchema = {
  200: {
    type: "object",
    properties: {
      id: { type: "string" },
      name: { type: "string" },
      description: { type: "string" },
      source: { type: "string" },
    },
    required: ["id", "name"],
    additionalProperties: false,
  },
};

export default apiExampleResponseSchema;
