import { expect, jest, test } from "@jest/globals";
import installOfflineShell from "../../../src/frontend/service/worker.mjs";

function createScope() {
  const listeners = new Map();
  const cacheNames = new Set(["core-shell-v0", "core-shell-v1", "another-app-offline-cache"]);
  return {
    addEventListener: (name, callback) => listeners.set(name, callback),
    listeners,
    caches: {
      open: jest.fn().mockResolvedValue({
        addAll: jest.fn().mockResolvedValue(undefined),
        put: jest.fn(),
      }),
      keys: jest.fn().mockImplementation(async () => [...cacheNames]),
      delete: jest.fn().mockImplementation(async (name) => cacheNames.delete(name)),
      match: jest.fn().mockResolvedValue(undefined),
    },
    clients: { claim: jest.fn() },
    fetch: jest.fn().mockResolvedValue({ ok: true, clone: () => "copy" }),
    location: { origin: "http://localhost" },
    skipWaiting: jest.fn(),
  };
}

function createEvent(request) {
  return {
    request,
    waitUntil: jest.fn(),
    respondWith: jest.fn(),
  };
}

test("activates the newest worker and removes obsolete Core caches", async () => {
  const scope = createScope();
  installOfflineShell(scope);
  const installEvent = createEvent();
  scope.listeners.get("install")(installEvent);
  await installEvent.waitUntil.mock.calls[0][0];
  expect(scope.skipWaiting).toHaveBeenCalled();

  const activateEvent = createEvent();
  scope.listeners.get("activate")(activateEvent);
  await activateEvent.waitUntil.mock.calls[0][0];
  expect(scope.caches.delete).toHaveBeenCalledWith("core-shell-v0");
  expect(scope.caches.delete).toHaveBeenCalledWith("core-shell-v1");
  await expect(scope.caches.keys()).resolves.toEqual(["another-app-offline-cache"]);
  expect(scope.clients.claim).toHaveBeenCalled();
});

test("activates immediately without writing dashboard assets to cache", async () => {
  const scope = createScope();
  installOfflineShell(scope);
  const installEvent = createEvent();
  scope.listeners.get("install")(installEvent);

  await installEvent.waitUntil.mock.calls[0][0];
  expect(scope.skipWaiting).toHaveBeenCalled();
  expect(scope.caches.open).not.toHaveBeenCalled();
});

test.each([
  ["POST", "http://localhost/page"],
  ["GET", "https://example.com/page"],
  ["GET", "http://localhost/api/example"],
  ["GET", "http://localhost/health"],
  ["GET", "http://localhost/ready"],
])("does not intercept %s %s", (method, url) => {
  const scope = createScope();
  installOfflineShell(scope);
  const event = createEvent({ method, url });
  scope.listeners.get("fetch")(event);
  expect(event.respondWith).not.toHaveBeenCalled();
});

test("always fetches an app asset without using the browser cache", async () => {
  const scope = createScope();
  scope.caches.match.mockResolvedValue("cached page");
  installOfflineShell(scope);
  const event = createEvent({ method: "GET", url: "http://localhost/" });
  scope.listeners.get("fetch")(event);
  await expect(event.respondWith.mock.calls[0][0]).resolves.toEqual({
    ok: true,
    clone: expect.any(Function),
  });
  expect(scope.fetch).toHaveBeenCalledWith(event.request, { cache: "no-store" });
});

test("fetches assets without storing responses", async () => {
  const scope = createScope();
  installOfflineShell(scope);
  const event = createEvent({ method: "GET", url: "http://localhost/screenshots/preview.png" });
  scope.listeners.get("fetch")(event);
  await expect(event.respondWith.mock.calls[0][0]).resolves.toEqual({
    ok: true,
    clone: expect.any(Function),
  });
  expect(scope.fetch).toHaveBeenCalledWith(event.request, { cache: "no-store" });
});

test("fetches a failed response without caching it", async () => {
  const scope = createScope();
  scope.fetch.mockResolvedValue({ ok: false });
  installOfflineShell(scope);
  const event = createEvent({ method: "GET", url: "http://localhost/styles.css" });
  scope.listeners.get("fetch")(event);
  await expect(event.respondWith.mock.calls[0][0]).resolves.toEqual({ ok: false });
  expect(scope.caches.open).not.toHaveBeenCalled();
});
