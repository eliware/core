import { execFile } from "node:child_process";
import { promisify } from "node:util";
import valid from "../webhook/revision.mjs";

export default async function drift(root, deployment, run = promisify(execFile)) {
  const desired = valid(deployment.revision) ? deployment.revision : null;
  const active = deployment.status === "succeeded" ? desired : null;
  const result = { desired, active, installed: null, dirty: null, state: "unknown" };
  try {
    const { stdout } = await run(
      "git",
      ["--no-optional-locks", "status", "--porcelain=v2", "--branch", "--untracked-files=no"],
      { cwd: root, timeout: 2000, maxBuffer: 262144 },
    );
    const revision = stdout.match(/^# branch\.oid ([a-f0-9]{40})$/mu)?.[1];
    if (!valid(revision)) return result;
    result.installed = revision;
    result.dirty = /^[12u] /mu.test(stdout);
    if (result.dirty || (desired && desired !== revision)) result.state = "changed";
    else if (active) result.state = "current";
  } catch {
    return result;
  }
  return result;
}
