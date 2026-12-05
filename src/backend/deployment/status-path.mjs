import * as fileSystem from "node:fs";
import { dirname, join, resolve } from "node:path";

export default function getPersistedStatusPaths(repositoryPath, fs = fileSystem) {
  if (!repositoryPath) return undefined;
  const dotGitPath = join(repositoryPath, ".git");
  let gitPath = dotGitPath;
  try {
    const gitFile = fs.readFileSync(dotGitPath, "utf8");
    const match = gitFile.match(/^gitdir:\s*(.+?)\s*$/u);
    if (match) gitPath = resolve(dirname(dotGitPath), match[1]);
  } catch {}
  return { gitPath, statusPath: join(gitPath, "eliware-core-deployment-status.json") };
}
