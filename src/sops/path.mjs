import { dirname } from "node:path";
import optional from "../manifest/optional.mjs";
export default function checkPath(fs, path, privateFile = false) {
  let directory = dirname(path);
  while (directory !== "/") {
    const stat = fs.lstatSync(directory);
    if (!stat.isDirectory() || stat.uid !== 0 || stat.mode & 0o022)
      throw new Error("Unsafe parent directory.");
    directory = dirname(directory);
  }
  const file = optional(() => fs.lstatSync(path));
  if (privateFile && !file) throw new Error("Missing private file.");
  if (
    file &&
    (!file.isFile() ||
      file.uid !== 0 ||
      file.nlink !== 1 ||
      file.mode & (privateFile ? 0o077 : 0o022))
  )
    throw new Error("Unsafe destination.");
  return file;
}
