import createDeploymentDiscordNotification from "./discord-notification.mjs";

export default async function notifyDeployment({ status, notify, branch, githubPayload }) {
  try {
    const { runId, status: result, startedAt, finishedAt, steps } = status.get();
    await notify(
      createDeploymentDiscordNotification({
        runId,
        status: result,
        branch,
        error: result === "failed" ? "Check the local status." : undefined,
        githubPayload: {
          repository: githubPayload?.repository,
          commits: Array.isArray(githubPayload?.commits)
            ? githubPayload.commits.map((commit) => ({ id: commit?.id }))
            : [],
        },
        startedAt,
        finishedAt,
        steps: (steps ?? []).map(({ status, internal }, index) => ({
          name: "Step " + (index + 1),
          status,
          internal,
        })),
      }),
    );
  } catch {
    try {
      status.update({ notificationError: "Discord notification failed." });
    } catch {
      // Notification errors do not stop deployment recovery or cleanup.
    }
  }
}
