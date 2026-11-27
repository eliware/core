import escapeMarkdown from "./escape.mjs";
import resolveNotificationLinks from "./links.mjs";

export default function normalizeDeploymentPayload({ branch = "main", githubPayload = {} } = {}) {
  const commits = Array.isArray(githubPayload.commits) ? githubPayload.commits : [];
  const { repository, compareUrl } = resolveNotificationLinks(githubPayload);
  const ref =
    typeof githubPayload.ref === "string" ? githubPayload.ref.replace(/^refs\/heads\//u, "") : "";
  const targetBranch = ref || branch;
  const actor = githubPayload.pusher?.name || githubPayload.sender?.login;
  return {
    commits,
    repository,
    compareUrl,
    targetBranch,
    author: actor ? { name: escapeMarkdown(actor), url: repository?.url } : undefined,
  };
}
