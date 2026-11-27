import { expect, test } from "@jest/globals";
import resolveScreenshotConfig from "../../../src/backend/screenshot/config.mjs";

test("uses explicit values before environment defaults", () => {
  expect(
    resolveScreenshotConfig({
      url: "http://localhost:5000/",
      output: "custom/page.png",
      environment: { WEB_URL: "http://localhost:4000/", SCREENSHOT_PATH: "output/page.png" },
    }),
  ).toEqual({ url: "http://localhost:5000/", output: "custom/page.png" });
});

test("uses environment defaults when explicit values are absent", () => {
  expect(resolveScreenshotConfig({ environment: {} })).toEqual({
    url: "http://127.0.0.1:9300/",
    output: "artifacts/home.png",
  });
});

test("uses process environment when no environment object is provided", () => {
  expect(
    resolveScreenshotConfig({ url: "http://localhost:5000/", output: "custom/page.png" }),
  ).toEqual({
    url: "http://localhost:5000/",
    output: "custom/page.png",
  });
});
