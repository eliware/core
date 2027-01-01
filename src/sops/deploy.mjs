import * as filesystem from "node:fs";
import { hostname } from "node:os";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import install from "./install.mjs";
import checkPath from "./path.mjs";

const identity = "/etc/eliware/age/identity.txt";
const policyPath = "/etc/eliware/core/secret-policy.json";
const bundle = "secrets/router.sops.json";

export default function deploy(
  repository,
  revision,
  {
    fs = filesystem,
    run = execFileSync,
    host = hostname().split(".")[0],
    uid = process.getuid(),
  } = {},
) {
  try {
    if (
      !fs.existsSync(policyPath) &&
      !fs.existsSync(join(repository, bundle)) &&
      !fs.existsSync("/etc/eliware/core/secret-state.json")
    )
      return false;
    if (
      uid !== 0 ||
      !/^[a-f0-9]{40}$/u.test(revision) ||
      repository !== "/eliware/" + host ||
      fs.realpathSync(repository) !== repository
    )
      throw new Error();
    checkPath(fs, identity, true);
    checkPath(fs, policyPath, true);
    const policy = JSON.parse(fs.readFileSync(policyPath, "utf8"));
    const options = {
      cwd: "/",
      timeout: 30000,
      maxBuffer: 1048576,
      stdio: ["pipe", "pipe", "pipe"],
      encoding: "utf8",
      env: { PATH: "/usr/bin:/bin", SOPS_AGE_KEY_FILE: identity, SOPS_DISABLE_VERSION_CHECK: "1" },
    };
    const git = (...args) => run("/usr/bin/git", ["-C", repository, ...args], options);
    if (git("rev-parse", "--verify", "HEAD").trim() !== revision) throw new Error();
    const source = git("show", revision + ":" + bundle);
    return install({
      fs,
      source,
      policy,
      host,
      revision,
      ancestor: (from, to) => git("merge-base", "--is-ancestor", from, to),
      decrypt: () =>
        run("/usr/local/bin/sops", ["decrypt", "--input-type", "json", "--output-type", "binary"], {
          ...options,
          input: source,
        }),
    });
  } catch {
    throw new Error("Core could not install the approved secrets.");
  }
}
