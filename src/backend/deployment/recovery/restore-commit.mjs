export default async function restorePreviousCommit({
  run,
  repositoryPath,
  previousCommit,
  steps,
}) {
  try {
    await run("git", ["reset", "--hard", previousCommit], { cwd: repositoryPath });
    steps.push({ name: "restore previous commit", status: "passed" });
    return undefined;
  } catch (error) {
    steps.push({ name: "restore previous commit", status: "failed" });
    return `Previous commit restore failed: ${String(error?.message ?? error).slice(0, 200)}`;
  }
}
