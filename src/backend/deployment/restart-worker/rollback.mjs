export default async function rollback(payload, steps, run) {
  await run("git", ["reset", "--hard", payload.previousCommit], { cwd: payload.repositoryPath });
  steps.push({ name: "restore previous commit", status: "passed" });
  await run("npm", ["ci", "--include=dev"], { cwd: payload.repositoryPath, timeout: 900_000 });
  steps.push({ name: "restore previous dependencies", status: "passed" });
}
