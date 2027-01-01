import destination from "./destination.mjs";
import { createHash } from "node:crypto";
import { dirname } from "node:path";
import checkPath from "./path.mjs";
import replace from "./replace.mjs";
import envelope from "./envelope.mjs";

const state = "/etc/eliware/core/secret-state.json";

export default function install({ fs, source, policy, host, decrypt, revision, ancestor }) {
  const recipients = envelope(source);
  const expected = [policy.router, policy.recovery];
  if (policy.operator) expected.push(policy.operator);
  if (policy.host !== host || JSON.stringify(expected.sort()) !== JSON.stringify(recipients))
    throw new Error("Unapproved recipients or host.");
  const previous = checkPath(fs, state) && JSON.parse(fs.readFileSync(state, "utf8"));
  const digest = createHash("sha256").update(source).digest("hex");
  if (previous) {
    if (!/^[a-f0-9]{40}$/u.test(previous.revision) || !Number.isSafeInteger(previous.generation))
      throw new Error("Invalid secret state.");
    ancestor(previous.revision, revision);
  }
  const { generation, files, host: target } = JSON.parse(decrypt());
  if (
    target !== host ||
    !Number.isSafeInteger(generation) ||
    !Number.isSafeInteger(policy.minimum) ||
    policy.minimum < 1 ||
    generation < policy.minimum ||
    (previous &&
      (generation < previous.generation ||
        (generation === previous.generation && digest !== previous.digest)))
  )
    throw new Error("Unapproved secret generation.");
  const names = Object.keys(files).sort();
  if (!names.length || JSON.stringify(names) !== JSON.stringify(policy.files.toSorted()))
    throw new Error("Unexpected secret list.");
  const writes = names.map((name) => {
    const path = destination(name);
    if (
      !path ||
      typeof files[name] !== "string" ||
      !files[name].trim() ||
      files[name].includes("\0")
    )
      throw new Error("Invalid secret.");
    checkPath(fs, path);
    const gid = name === "kea-password" ? fs.lstatSync(dirname(path)).gid : 0;
    if (name === "kea-password" && !gid) throw new Error("Missing Kea group.");
    return { path, gid, value: files[name] };
  });
  if (previous?.digest === digest && previous.complete) return false;
  const record = { revision, generation, digest, environment: names.includes("environment") };
  replace(fs, state, JSON.stringify({ ...record, complete: false }));
  for (const { path, value, gid } of writes) replace(fs, path, value, gid);
  replace(fs, state, JSON.stringify({ ...record, complete: true }));
  return record.environment;
}
