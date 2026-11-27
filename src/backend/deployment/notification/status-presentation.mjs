import escapeMarkdown from "./escape.mjs";

export default function createDeploymentStatusPresentation({ status, failedStep, error }) {
  const succeeded = status === "succeeded";
  const failure =
    !succeeded && (failedStep || error)
      ? {
          name: "Failure",
          value: [
            failedStep ? `Failed at ${escapeMarkdown(failedStep)}.` : "Deployment failed.",
            error,
          ]
            .filter(Boolean)
            .map(escapeMarkdown)
            .join("\n"),
        }
      : undefined;
  return {
    succeeded,
    title: `${succeeded ? "✅" : "❌"} Core deployment ${succeeded ? "succeeded" : "failed"}`,
    color: succeeded ? 0x00ff00 : 0xff0000,
    failure,
  };
}
