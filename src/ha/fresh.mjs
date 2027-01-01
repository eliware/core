import checkPath from "../sops/path.mjs";
export default function fresh(io, id, pid, clock) {
  try {
    const path = "/run/core-election-" + id + "." + pid + ".json";
    checkPath(io, path, true);
    const { signature, since, last } = JSON.parse(io.readFileSync(path, "utf8"));
    const seconds = JSON.parse(signature)[2];
    const age = clock() * 1000 - last;
    return (
      Number.isInteger(seconds) &&
      seconds > 0 &&
      age >= 0 &&
      age <= 5000 &&
      last - since >= seconds * 1000
    );
  } catch {
    return false;
  }
}
