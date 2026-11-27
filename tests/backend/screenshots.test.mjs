import { beforeEach, expect, jest, test } from "@jest/globals";
import { resolve } from "node:path";

const prepareScreenshotOutput = jest.fn();
const capturePageScreenshot = jest.fn();
const resolveScreenshotConfig = jest.fn();
jest.unstable_mockModule("../../src/backend/screenshot/output.mjs", () => ({
  default: prepareScreenshotOutput,
}));
jest.unstable_mockModule("../../src/backend/browser-capture.mjs", () => ({
  default: capturePageScreenshot,
}));
jest.unstable_mockModule("../../src/backend/screenshot/config.mjs", () => ({
  default: resolveScreenshotConfig,
}));
const captureScreenshot = (await import("../../src/backend/screenshots.mjs")).default;

beforeEach(() => {
  prepareScreenshotOutput.mockReset();
  resolveScreenshotConfig.mockReset();
  capturePageScreenshot
    .mockReset()
    .mockImplementation(async ({ prepareTarget }) => prepareTarget());
});

test("coordinates capture through the configuration, output, and browser helpers", async () => {
  const input = {
    url: "http://localhost:9300/",
    output: "artifacts/home.png",
    makeDirectory: jest.fn(),
  };
  const options = { url: input.url, output: input.output };
  resolveScreenshotConfig.mockReturnValue(options);
  prepareScreenshotOutput.mockResolvedValue(resolve(options.output));

  await expect(captureScreenshot(input)).resolves.toBe(resolve(options.output));

  expect(resolveScreenshotConfig).toHaveBeenCalledWith({
    url: input.url,
    output: input.output,
  });
  expect(capturePageScreenshot).toHaveBeenCalledWith({
    url: options.url,
    prepareTarget: expect.any(Function),
  });
  await expect(capturePageScreenshot.mock.calls[0][0].prepareTarget()).resolves.toBe(
    resolve(options.output),
  );
  expect(prepareScreenshotOutput).toHaveBeenCalledWith(options.output, input.makeDirectory);
});
