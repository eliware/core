import { beforeEach, expect, jest, test } from "@jest/globals";
import { resolve } from "node:path";

const prepareScreenshotOutput = jest.fn();
const capturePageScreenshot = jest.fn();
jest.unstable_mockModule("../../src/backend/screenshot/output.mjs", () => ({
  default: prepareScreenshotOutput,
}));
jest.unstable_mockModule("../../src/backend/browser-capture.mjs", () => ({
  default: capturePageScreenshot,
}));
const captureScreenshot = (await import("../../src/backend/screenshots.mjs")).default;

beforeEach(() => {
  prepareScreenshotOutput.mockReset();
  capturePageScreenshot
    .mockReset()
    .mockImplementation(async ({ prepareTarget }) => prepareTarget());
});

test("coordinates capture through the output and browser helpers", async () => {
  const input = {
    url: "http://localhost:9300/",
    output: "artifacts/home.png",
    makeDirectory: jest.fn(),
  };
  prepareScreenshotOutput.mockResolvedValue(resolve(input.output));

  await expect(captureScreenshot(input)).resolves.toBe(resolve(input.output));

  expect(capturePageScreenshot).toHaveBeenCalledWith({
    url: input.url,
    prepareTarget: expect.any(Function),
  });
  await expect(capturePageScreenshot.mock.calls[0][0].prepareTarget()).resolves.toBe(
    resolve(input.output),
  );
  expect(prepareScreenshotOutput).toHaveBeenCalledWith(input.output, input.makeDirectory);
});

test("uses environment defaults when URL and output are omitted", async () => {
  await captureScreenshot({
    makeDirectory: jest.fn(),
    environment: { WEB_URL: "http://localhost:6400/", SCREENSHOT_PATH: "artifacts/test.png" },
  });
  expect(capturePageScreenshot).toHaveBeenCalledWith({
    url: "http://localhost:6400/",
    prepareTarget: expect.any(Function),
  });
  await capturePageScreenshot.mock.calls.at(-1)[0].prepareTarget();
  expect(prepareScreenshotOutput).toHaveBeenCalledWith("artifacts/test.png", expect.any(Function));
});

test("prefers explicit values over environment defaults", async () => {
  await captureScreenshot({
    url: "http://localhost:5000/",
    output: "custom/page.png",
    makeDirectory: jest.fn(),
    environment: { WEB_URL: "http://localhost:4000/", SCREENSHOT_PATH: "output/page.png" },
  });
  expect(capturePageScreenshot).toHaveBeenCalledWith({
    url: "http://localhost:5000/",
    prepareTarget: expect.any(Function),
  });
  await capturePageScreenshot.mock.calls.at(-1)[0].prepareTarget();
  expect(prepareScreenshotOutput).toHaveBeenCalledWith("custom/page.png", expect.any(Function));
});
