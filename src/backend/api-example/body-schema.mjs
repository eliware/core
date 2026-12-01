export default {
  type: "object",
  properties: {
    name: { type: "string", minLength: 1, maxLength: 80 },
    description: { type: "string", maxLength: 280 },
  },
  required: ["name"],
  additionalProperties: false,
};
