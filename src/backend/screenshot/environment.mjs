export default function resolveScreenshotEnvironment(environment = process.env) {
  return {
    url: environment.WEB_URL ?? "http://127.0.0.1:9300/",
    output: environment.SCREENSHOT_PATH ?? "artifacts/home.png",
  };
}
