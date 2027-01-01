import { homedir, devNull } from "node:os";
import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import validRevision from "../backend/webhook/revision.mjs";

export default function target(root, { io = fs, run = execFileSync } = {}) {
  if (io.realpathSync(root) !== root || !io.lstatSync(join(root, ".git")).isDirectory())
    throw new Error("Invalid checkout.");
  const git = (...args) =>
    run("git", ["--no-replace-objects", "-C", root, ...args], {
      cwd: homedir(),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      timeout: 5000,
      maxBuffer: 65536,
      env: {
        PATH: process.env.PATH,
        SystemRoot: process.env.SystemRoot,
        GIT_CONFIG_NOSYSTEM: "1",
        GIT_CONFIG_GLOBAL: devNull,
      },
    }).trim();
  const revision = git("rev-parse", "--verify", "HEAD");
  if (!validRevision(revision)) throw new Error("Invalid revision.");
  const text = git("show", revision + ":core-api.json");
  JSON.parse(text);
  const { router, origin, ...extra } = parse(text, { prettyErrors: false, maxAliasCount: 0 });
  if (
    Object.keys(extra).length ||
    typeof router !== "string" ||
    !/^[a-z][a-z0-9-]{0,62}$/u.test(router) ||
    typeof origin !== "string" ||
    !origin.startsWith("https://") ||
    new URL(origin).origin !== origin
  )
    throw new Error("Invalid router metadata.");
  return { router, origin, revision };
}
