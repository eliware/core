import escapeMarkdown from "./notification/escape.mjs";
import formatCommits from "./notification/commits.mjs";
import formatFileChanges from "./notification/files.mjs";
import formatSteps from "./notification/steps.mjs";
import formatDeploymentDuration from "./notification/duration.mjs";
import normalizeDeploymentPayload from "./notification/payload.mjs";
import createDeploymentStatusPresentation from "./notification/status-presentation.mjs";

export default function createDeploymentDiscordNotification({
  status,
  runId,
  branch = "main",
  githubPayload = {},
  steps = [],
  failedStep,
  error,
  recovery,
  startedAt,
  finishedAt,
}) {
  const presentation = createDeploymentStatusPresentation({ status, failedStep, error });
  const { commits, repository, compareUrl, targetBranch, author } = normalizeDeploymentPayload({
    branch,
    githubPayload,
  });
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
  const elapsed = formatDeploymentDuration(startedAt, finishedAt);
  if (elapsed) fields.push({ name: "Duration", value: elapsed, inline: true });

  const description = [
    `Branch: **${escapeMarkdown(targetBranch)}**`,
    `Commits: **${commits.length}**`,
  ].join("\n");

  return {
    title: presentation.title,
    message: description,
    color: presentation.color,
    fields,
    url: compareUrl ?? repository?.url,
    author,
    footer: { text: `Core deployment · ${runId ?? "unknown"}` },
    timestamp: finishedAt ?? startedAt,
  };
}
