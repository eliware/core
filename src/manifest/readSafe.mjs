export default function readSafe(fs, path, allowed) {
  const actual = fs.realpathSync(path);
  if (!allowed.includes(actual) || !fs.statSync(actual).isFile())
    throw new Error("Unsafe router file.");
  return fs.readFileSync(actual);
}
