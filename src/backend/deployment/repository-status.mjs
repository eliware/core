export default async function getRepositoryStatus(run, repositoryPath) {
  const result = await run("git", ["status", "--porcelain"], { cwd: repositoryPath });
  const exitCode = result?.code ?? result?.exitCode ?? result?.status;
  if (exitCode !== undefined && exitCode !== 0)
    throw new Error(`Git status exited with code ${exitCode}.`);
  return String(result?.stdout ?? "").trim();
}
