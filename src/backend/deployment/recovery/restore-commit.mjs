export default async function restorePreviousCommit({
  run,
  repositoryPath,
  previousCommit,
  steps,
  dependenciesAttempted,
}) {
  try {
    await run("git", ["reset", "--hard", previousCommit], { cwd: repositoryPath });
    steps.push({ name: "restore previous commit", status: "passed" });
  } catch (error) {
    steps.push({ name: "restore previous commit", status: "failed" });
    return `Previous commit restore failed: ${String(error?.message ?? error).slice(0, 200)}`;
  }
  if (!dependenciesAttempted) return undefined;
  try {
    await run("npm", ["ci", "--include=dev"], { cwd: repositoryPath, timeout: 900_000 });
    steps.push({ name: "restore previous dependencies", status: "passed" });
    return undefined;
  } catch (error) {
    steps.push({ name: "restore previous dependencies", status: "failed" });
    return `Previous dependency restore failed: ${String(error?.message ?? error).slice(0, 200)}`;
  }
}
