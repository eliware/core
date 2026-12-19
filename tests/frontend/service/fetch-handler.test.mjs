import { expect, jest, test } from "@jest/globals";
import handleShellFetch from "../../../src/frontend/service/fetch-handler.mjs";

test("fetches same-origin assets without storing them", () => {
  const scope = { location: { origin: "http://localhost" }, fetch: jest.fn() };
  const event = {
    request: { method: "GET", url: "http://localhost/asset.js" },
    respondWith: jest.fn(),
  };
  handleShellFetch(scope, event);
  expect(scope.fetch).toHaveBeenCalledWith(event.request, { cache: "no-store" });
  expect(event.respondWith).toHaveBeenCalledWith(scope.fetch.mock.results[0].value);
});

test.each([
  ["POST", "http://localhost/asset.js"],
  ["GET", "https://example.com/asset.js"],
  ["GET", "http://localhost/api/status"],
  ["GET", "http://localhost/health"],
  ["GET", "http://localhost/ready"],
])("passes through %s %s", (method, url) => {
  const scope = { location: { origin: "http://localhost" }, fetch: jest.fn() };
  const event = { request: { method, url }, respondWith: jest.fn() };
  handleShellFetch(scope, event);
  expect(scope.fetch).not.toHaveBeenCalled();
  expect(event.respondWith).not.toHaveBeenCalled();
});
