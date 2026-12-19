import formatDeploymentDuration from "./notification/duration.mjs";
import normalizeDeploymentPayload from "./notification/payload.mjs";
import createDeploymentStatusPresentation from "./notification/status-presentation.mjs";
import createDeploymentFields from "./notification/fields.mjs";
import formatDeploymentMessage from "./notification/message.mjs";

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
  const elapsed = formatDeploymentDuration(startedAt, finishedAt);
  const fields = createDeploymentFields({
    runId,
    targetBranch,
    repository,
    commits,
    steps,
    presentation,
    recovery,
    elapsed,
  });

  return {
    title: presentation.title,
    message: formatDeploymentMessage(targetBranch, commits.length),
    color: presentation.color,
    fields,
    url: compareUrl ?? repository?.url,
    author,
    footer: { text: `Core deployment · ${runId ?? "unknown"}` },
    timestamp: finishedAt ?? startedAt,
  };
}
