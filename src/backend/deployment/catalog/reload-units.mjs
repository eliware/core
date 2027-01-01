import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import runDeploymentStep from "../step.mjs";
import recordDeploymentStep from "../step/result.mjs";

const properties =
  "LoadState,ActiveState,NeedDaemonReload,FragmentPath,DropInPaths,TimersCalendar,TimersMonotonic,NextElapseUSecRealtime,NextElapseUSecMonotonic";

async function inspect(unit, run, cwd) {
  const args = ["show", "--all", "--property=" + properties, "--", unit];
  try {
    return (await run("systemctl", args, { cwd, timeout: 30000 })).stdout;
  } catch (error) {
    if (error.code === 4 && /^LoadState=not-found$/mu.test(error.stdout)) return error.stdout;
    throw error;
  }
}

async function verifyCalendar(files, cwd, values, run) {
  const expected = [];
  for (const file of files.toSorted()) {
    const path = resolve(cwd, file);
    if (!existsSync(path)) continue;
    for (const [, expression] of readFileSync(path, "utf8").matchAll(
      /^[ \t]*OnCalendar[ \t]*=(.*)$/gmu,
    )) {
      if (expression.trim()) expected.push(expression.trim());
      else expected.length = 0;
    }
  }
  const actual = [...(values.TimersCalendar ?? "").matchAll(/OnCalendar=([^;}]*)/gu)].map((m) =>
    m[1].trim(),
  );
  for (const expression of expected) {
    if (actual.includes(expression)) continue;
    const { stdout } = await run("systemd-analyze", ["calendar", "--", expression], {
      cwd,
      timeout: 30000,
      env: { ...process.env, LC_ALL: "C" },
    });
    const normalized = stdout.match(/Normalized form: (.+)/u)?.[1];
    if (!actual.includes(normalized))
      throw new Error("The loaded calendar differs from the timer definition.");
  }
}

async function verify(unit, files, cwd, output, run) {
  const values = Object.fromEntries(
    output
      .trim()
      .split("\n")
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index), line.slice(index + 1)];
      }),
  );
  const removed = values.LoadState === "not-found";
  if (!removed && (values.LoadState !== "loaded" || values.NeedDaemonReload !== "no"))
    throw new Error("Systemd did not load the unit.");
  const paths = [values.FragmentPath, ...(values.DropInPaths ?? "").split(" ")];
  for (const file of files) {
    const present = existsSync(resolve(cwd, file));
    if (
      present !== (!removed && (paths.includes("/" + file) || paths.includes(resolve(cwd, file))))
    )
      throw new Error("The loaded unit paths differ from the checkout.");
  }
  if (removed || values.ActiveState !== "active") return;
  if (unit.endsWith(".service")) return "Review the active service for a required restart.";
  await verifyCalendar(files, cwd, values, run);
  for (const [schedule, next] of [
    [values.TimersCalendar, values.NextElapseUSecRealtime],
    [values.TimersMonotonic, values.NextElapseUSecMonotonic],
  ]) {
    if (
      /On[A-Za-z]+=[^;} ]/u.test(schedule) &&
      next &&
      !/^(?:0|n\/a|infinity|\[not set\])$/iu.test(next)
    )
      return `${schedule} Next run: ${next}`;
  }
  throw new Error("The active timer lacks a schedule or next run.");
}

export default async function reloadUnits({ units, repositoryPath, run, steps, onStart, prefix }) {
  await runDeploymentStep({
    name: prefix + "daemon-reload",
    command: "systemctl",
    args: ["daemon-reload"],
    repositoryPath,
    run,
    steps,
    onStart,
  });
  for (const [unit, files] of units) {
    const name = prefix + "verify " + unit;
    onStart(name, steps);
    try {
      const output = await inspect(unit, run, repositoryPath);
      const detail = await verify(unit, files, repositoryPath, output, run);
      recordDeploymentStep(steps, name);
      if (detail) steps.at(-1).detail = detail;
    } catch (error) {
      throw recordDeploymentStep(steps, name, error);
    }
  }
}
