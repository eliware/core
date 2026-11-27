import readUniqueInstanceValue from "./field-value.mjs";

export default function readInstanceId(body) {
  return readUniqueInstanceValue(body, /virtual_router_id\s+(\d+)/u, /virtual_router_id\s+\S+/gu);
}
