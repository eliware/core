import readUniqueInstanceValue from "./field-value.mjs";

export default function readInstanceSource(body) {
  return readUniqueInstanceValue(body, /unicast_src_ip\s+(\S+)/u, /unicast_src_ip\s+\S+/gu);
}
