export default function recordDeploymentStep(steps, name, error) {
  if (arguments.length < 3) {
    steps.push({ name, status: "passed" });
    return undefined;
  }
  steps.push({ name, status: "failed", detail: String(error?.message ?? error).slice(0, 300) });
  return Object.assign(new Error(`${name} failed.`), { cause: error, stepName: name });
}
