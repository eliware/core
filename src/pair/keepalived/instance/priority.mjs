import readUniqueInstanceValue from "./field-value.mjs";

export default function readInstancePriority(body) {
  const value = readUniqueInstanceValue(body, /priority\s+(\d+)/u, /priority\s+\S+/gu);
  return Number(value);
}
