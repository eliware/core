import { expect, test } from "@jest/globals";
import resolveScreenshotEnvironment from "../../../src/backend/screenshot/environment.mjs";

test("maps environment values and built-in defaults", () => {
  expect(
    resolveScreenshotEnvironment({
      WEB_URL: "http://localhost:4000/",
      SCREENSHOT_PATH: "output/page.png",
    }),
  ).toEqual({ url: "http://localhost:4000/", output: "output/page.png" });
  expect(resolveScreenshotEnvironment({})).toEqual({
    url: "http://127.0.0.1:9300/",
    output: "artifacts/home.png",
  });
});

test("reads the process environment when no mapping is supplied", () => {
  const originalUrl = process.env.WEB_URL;
  process.env.WEB_URL = "http://localhost:6000/";
  try {
    expect(resolveScreenshotEnvironment()).toMatchObject({ url: "http://localhost:6000/" });
  } finally {
    if (originalUrl === undefined) delete process.env.WEB_URL;
    else process.env.WEB_URL = originalUrl;
  }
});
