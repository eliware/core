import { fileURLToPath } from "node:url";

const workerPath = fileURLToPath(new URL("../../../bin/core-restart-worker.mjs", import.meta.url));

export default async function scheduleCoreRestart({
  run,
  runId,
  repositoryPath,
  previousCommit,
  catalogActions,
  status,
  readStatus,
  serviceUnit,
  port,
  branch,
  githubPayload,
}) {
  const payload = Buffer.from(
    JSON.stringify({
      repositoryPath,
      previousCommit,
      catalogActions,
      serviceUnit,
      port,
      branch,
      githubPayload,
      status,
    }),
  ).toString("base64url");
  try {
    await run(
      "systemd-run",
      [
        "--quiet",
        `--unit=eliware-core-restart-${runId}`,
        "--collect",
        "--property=Type=exec",
        `--property=WorkingDirectory=${repositoryPath}`,
        process.execPath,
        workerPath,
        payload,
      ],
      { cwd: repositoryPath, timeout: 30_000 },
    );
  } catch (launchError) {
    let output;
    try {
      const result = await run(
        "systemctl",
        [
          "show",
          `eliware-core-restart-${runId}.service`,
          "--property=LoadState,ActiveState,ExecMainStartTimestampMonotonic",
        ],
        { timeout: 5000 },
      );
      output = result.stdout;
    } catch (checkError) {
      output = checkError.stdout;
    }
    const latest = readStatus?.();
    if (latest?.runId === runId && latest.status !== "running") return;
    if (
      typeof output === "string" &&
      /(?:^|\n)ExecMainStartTimestampMonotonic=[1-9][0-9]*/u.test(output)
    )
      return;
    if (typeof output === "string" && /(?:^|\n)LoadState=not-found(?:\n|$)/u.test(output))
      throw launchError;
    if (
      typeof output === "string" &&
      /(?:^|\n)ActiveState=failed(?:\n|$)/u.test(output) &&
      /(?:^|\n)ExecMainStartTimestampMonotonic=0(?:\n|$)/u.test(output)
    )
      throw launchError;
    const error = new Error(`Core worker handoff is unknown: ${String(launchError).slice(0, 200)}`);
    error.handoffUnknown = true;
    throw error;
  }
}
