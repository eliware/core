export default function formatDeploymentDuration(startedAt, finishedAt) {
  const start = Date.parse(startedAt ?? "");
  const finish = Date.parse(finishedAt ?? "");
  if (!Number.isFinite(start) || !Number.isFinite(finish) || finish < start) return undefined;
  return `${Math.round((finish - start) / 1000)} seconds`;
}
