import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";

export default function replace(fs, path, contents, gid = 0) {
  const temporary = join(dirname(path), "." + randomUUID() + ".tmp");
  const fd = fs.openSync(temporary, "wx", 0o600);
  try {
    try {
      fs.writeFileSync(fd, contents);
      fs.fchownSync(fd, 0, gid);
      fs.fchmodSync(fd, gid === 0 ? 0o600 : 0o640);
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(temporary, path);
  } catch (error) {
    fs.unlinkSync(temporary);
    throw error;
  }
  const directory = fs.openSync(dirname(path), "r");
  try {
    fs.fsyncSync(directory);
  } finally {
    fs.closeSync(directory);
  }
}
