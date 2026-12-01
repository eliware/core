import replayConfiguration from "./configuration.mjs";

export default async function replayPreviousConfiguration({
  run,
  repositoryPath,
  steps,
  catalogActions,
}) {
  try {
    await replayConfiguration({ run, repositoryPath, steps, catalogActions });
    return undefined;
  } catch (error) {
    steps.push({
      name: catalogActions ? "restore catalog actions" : "reload previous configuration",
      status: "failed",
      detail: String(error?.message ?? error).slice(0, 300),
    });
    return "Previous commit restored, but its reload failed.";
  }
}
