import { readFile } from "node:fs/promises";

export default function readTextFile(path, encoding) {
  return readFile(path, encoding);
}
