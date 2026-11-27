import { basename } from "node:path";

export default function getDefaultZoneOrigin(fileName) {
  return `${basename(fileName).replace(/\.(?:zone|db|dns)$/iu, "")}.`;
}
