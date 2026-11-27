import readUniqueInstanceValue from "./field-value.mjs";

export default function readInstanceState(body) {
  return readUniqueInstanceValue(body, /state\s+(MASTER|BACKUP)/u, /state\s+\S+/gu);
}
