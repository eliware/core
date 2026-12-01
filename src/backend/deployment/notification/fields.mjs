import escapeMarkdown from "./escape.mjs";
import formatCommits from "./commits.mjs";
import formatFileChanges from "./files.mjs";
import formatSteps from "./steps.mjs";

export default function createDeploymentFields({
  runId,
  targetBranch,
  repository,
  commits,
  steps,
  presentation,
  recovery,
  elapsed,
}) {
  const fields = [
    { name: "Deployment ID", value: String(runId ?? "unknown"), inline: true },
    { name: "Branch", value: escapeMarkdown(targetBranch), inline: true },
    {
      name: "Repository",
      value: repository
        ? `[${escapeMarkdown(repository.name)}](${repository.url})`
        : "Unknown repository",
      inline: true,
    },
    { name: `Commits (${commits.length})`, value: formatCommits(commits, repository) },
    ...formatFileChanges(commits),
    { name: "Deployment steps", value: formatSteps(steps) },
  ];
  if (presentation.failure) fields.push(presentation.failure);
  if (recovery) fields.push({ name: "Recovery", value: escapeMarkdown(recovery) });
  if (elapsed) fields.push({ name: "Duration", value: elapsed, inline: true });
  return fields;
}
