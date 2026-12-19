import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import executeDeployment from "../src/backend/deployment/execute.mjs";
import recoverDeployment from "../src/backend/deployment/recovery-unit.mjs";
import scheduleCoreRestart from "../src/backend/deployment/schedule-restart.mjs";
import createDeploymentStatus from "../src/backend/deployment/status.mjs";

const exec = promisify(execFile);
const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error("Set npm_execpath to the npm CLI path.");
const root = await mkdtemp(join(tmpdir(), "core-rollback-"));
const repositoryPath = join(root, "repo");
const npm = (args, cwd) =>
  exec(process.execPath, [npmCli, ...args], {
    cwd,
    env: { ...process.env, npm_config_offline: "true", npm_config_ignore_scripts: "true" },
    timeout: 120000,
  });
const git = (args) => exec("git", args, { cwd: repositoryPath });
try {
  await mkdir(repositoryPath);
  const archives = [];
  for (const version of ["1.0.0", "2.0.0"]) {
    const fixture = join(root, version);
    await mkdir(fixture);
    await writeFile(
      join(fixture, "package.json"),
      JSON.stringify({ name: "fixture-core", version }),
    );
    const packed = await npm(["pack", "--pack-destination", root, "--json"], fixture);
    archives.push(join(root, Object.values(JSON.parse(packed.stdout))[0].filename));
  }
  await git(["init", "-b", "main"]);
  await git(["config", "user.email", "fixture@example.com"]);
  await git(["config", "user.name", "Fixture"]);
  await writeFile(join(repositoryPath, ".gitignore"), "node_modules/\n");
  const setVersion = async (index) => {
    await writeFile(
      join(repositoryPath, "package.json"),
      JSON.stringify({
        name: "fixture-router",
        version: index ? "2.0.0" : "1.0.0",
        dependencies: { "fixture-core": `file:${archives[index]}` },
      }),
    );
    await npm(["install", "--package-lock-only"], repositoryPath);
    await git(["add", "."]);
    await git(["commit", "-m", `version ${index}`]);
    return (await git(["rev-parse", "HEAD"])).stdout.trim();
  };
  const previousCommit = await setVersion(0);
  const candidate = await setVersion(1);
  await git(["reset", "--hard", previousCommit]);
  await npm(["ci"], repositoryPath);
  const installedVersion = async () =>
    JSON.parse(
      await readFile(join(repositoryPath, "node_modules", "fixture-core", "package.json"), "utf8"),
    ).version;
  const commands = [];
  const run = async (command, args) => {
    commands.push([command, args]);
    if (command === "git")
      return git(args[0] === "pull" ? ["merge", "--ff-only", candidate] : args);
    if (command === "systemd-run") throw new Error("worker launch rejected");
    if (command === "systemctl") return { stdout: "LoadState=not-found\n" };
    if (command === "npm" && args[0] === "ci") return npm(args, repositoryPath);
    return { stdout: "" };
  };
  const status = createDeploymentStatus();
  let notifications = 0;
  await executeDeployment({
    event: "push",
    runId: "123",
    releaseLock: () => {},
    repositoryPath,
    branch: "main",
    run,
    recover: recoverDeployment,
    now: () => new Date(),
    status,
    notify: () => {
      notifications++;
    },
    readVersion: installedVersion,
    loadCatalog: () => null,
    scheduleRestart: scheduleCoreRestart,
    serviceUnit: "core.service",
  });
  assert.equal((await git(["rev-parse", "HEAD"])).stdout.trim(), previousCommit);
  assert.equal(
    JSON.parse(await readFile(join(repositoryPath, "package-lock.json"), "utf8")).packages[
      "node_modules/fixture-core"
    ].version,
    "1.0.0",
  );
  assert.equal(await installedVersion(), "1.0.0");
  assert.equal(status.get().status, "failed");
  assert.equal(status.get().error, "worker launch rejected");
  assert(
    status
      .get()
      .steps.some(
        (step) => step.name === "restore previous dependencies" && step.status === "passed",
      ),
  );
  assert.equal(notifications, 1);
  assert(!commands.some(([command, args]) => command === "systemctl" && args[0] === "restart"));
  console.log("Disposable deployment rollback passed.");
} finally {
  await rm(root, { recursive: true, force: true });
}
