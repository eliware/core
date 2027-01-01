import validateBranch from "../config/branch.mjs";
import validRevision from "../webhook/revision.mjs";

export default async function approvedRevision({ revision, branch, repositoryPath, run, runStep }) {
  if (!validRevision(revision)) throw new Error("Missing or invalid signed revision.");
  const ref = "refs/heads/" + validateBranch(branch);
  await runStep("fetch approved branch", "git", ["fetch", "origin", ref]);
  const result = await run("git", ["rev-parse", "--verify", "FETCH_HEAD^{commit}"], {
    cwd: repositoryPath,
  });
  if (result.stdout.trim() !== revision)
    throw new Error("The signed revision differs from the branch tip.");
  return revision;
}
