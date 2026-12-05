import escapeMarkdown from "./escape.mjs";

export default function createDeploymentStatusPresentation({ status, failedStep, error }) {
  const succeeded = status === "succeeded";
  const recovered = status === "recovered";
  const failure =
    !succeeded && !recovered && (failedStep || error)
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
    title: recovered
      ? "⚠️ Core deployment recovered"
      : `${succeeded ? "✅" : "❌"} Core deployment ${succeeded ? "succeeded" : "failed"}`,
    color: recovered ? 0xffcc00 : succeeded ? 0x00ff00 : 0xff0000,
    failure,
  };
}
