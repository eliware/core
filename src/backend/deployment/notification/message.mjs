import escapeMarkdown from "./escape.mjs";

export default function formatDeploymentMessage(branch, commitCount) {
  return [`Branch: **${escapeMarkdown(branch)}**`, `Commits: **${commitCount}**`].join("\n");
}
