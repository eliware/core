import capturePageScreenshot from "./browser-capture.mjs";
import resolveScreenshotEnvironment from "./screenshot/environment.mjs";
import prepareScreenshotOutput from "./screenshot/output.mjs";

export default async function captureScreenshot({ url, output, makeDirectory, environment }) {
  const defaults = resolveScreenshotEnvironment(environment);
  const targetUrl = url ?? defaults.url;
  const outputPath = output ?? defaults.output;
  return capturePageScreenshot({
    url: targetUrl,
    prepareTarget: () => prepareScreenshotOutput(outputPath, makeDirectory),
  });
}
