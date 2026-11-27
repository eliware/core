import resolveScreenshotEnvironment from "./environment.mjs";

export default function resolveScreenshotConfig({ url, output, environment = process.env }) {
  const defaults = resolveScreenshotEnvironment(environment);
  return {
    url: url ?? defaults.url,
    output: output ?? defaults.output,
  };
}
