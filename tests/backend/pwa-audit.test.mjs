import { afterEach, expect, jest, test } from "@jest/globals";
import runPwaAudit from "../../src/backend/pwa-audit.mjs";

const descriptors = new Map();

function setGlobal(name, value) {
  descriptors.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
  Object.defineProperty(globalThis, name, { configurable: true, value });
}

afterEach(() => {
  for (const [name, descriptor] of descriptors) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else delete globalThis[name];
  }
  descriptors.clear();
});

function createPage({ response = { ok: () => true }, offlineResponse = { ok: () => true } } = {}) {
  return {
    goto: jest.fn().mockResolvedValue(response),
    evaluate: jest.fn((callback, value) => callback(value)),
    reload: jest.fn().mockResolvedValueOnce(response).mockResolvedValueOnce(offlineResponse),
    setOfflineMode: jest.fn(),
    title: jest.fn().mockResolvedValue("Core"),
  };
}

test("reports install assets, worker control, and offline app shell", async () => {
  const assets = [
    { src: "/icon-192.png", sizes: "192x192" },
    { src: "/icon-maskable.png", sizes: "512x512", purpose: "any maskable" },
    { src: "/desktop.png", form_factor: "wide" },
    { src: "/mobile.png", form_factor: "narrow" },
    { src: "/vector.svg", sizes: "any" },
    null,
    { purpose: "any" },
  ];
  const manifest = {
    display: "standalone",
    name: "Core",
    start_url: "/",
    icons: assets.slice(0, 2).concat(assets.slice(4)),
    screenshots: assets.slice(2, 4),
  };
  setGlobal("document", { querySelector: () => ({ href: "/manifest.webmanifest" }) });
  setGlobal(
    "fetch",
    jest.fn(async (url) => ({
      ok: true,
      json: async () => manifest,
      blob: async () => ({
        width: url.includes("192") ? 192 : 512,
        height: url.includes("192") ? 192 : 512,
      }),
    })),
  );
  setGlobal("createImageBitmap", async (blob) => blob);
  setGlobal("navigator", { serviceWorker: { ready: Promise.resolve(), controller: {} } });
  const page = createPage();
  const checks = await runPwaAudit({ newPage: async () => page }, new URL("https://core.example/"));
  expect(checks).toHaveLength(9);
  expect(checks.every(({ passed }) => passed)).toBe(true);
  expect(page.setOfflineMode).toHaveBeenCalledWith(true);
});

test("reports missing manifest and worker support without throwing", async () => {
  setGlobal("document", { querySelector: () => null });
  setGlobal("fetch", jest.fn());
  setGlobal("navigator", { serviceWorker: { ready: Promise.resolve(), controller: null } });
  const page = createPage({ response: null, offlineResponse: null });
  page.title.mockResolvedValue("");
  const checks = await runPwaAudit({ newPage: async () => page }, new URL("https://core.example/"));
  expect(checks.filter(({ passed }) => !passed).map(({ name }) => name)).toEqual([
    "App page loads",
    "Manifest loads",
    "Manifest has an install layout",
    "Manifest images load",
    "Manifest has install icons",
    "Manifest has a maskable icon",
    "Manifest has desktop and mobile previews",
    "Offline worker controls the app",
    "App shell loads offline",
  ]);
});

test("reports failed manifest and asset requests with incomplete metadata", async () => {
  setGlobal("document", { querySelector: () => ({ href: "/manifest.webmanifest" }) });
  setGlobal(
    "fetch",
    jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          display: "browser",
          icons: [{ src: "/broken.png" }],
          screenshots: null,
        }),
      })
      .mockResolvedValueOnce({ ok: false }),
  );
  setGlobal("navigator", { serviceWorker: { ready: Promise.resolve(), controller: null } });
  const page = createPage({ response: null, offlineResponse: null });
  page.title.mockResolvedValue("");
  const checks = await runPwaAudit({ newPage: async () => page }, new URL("https://core.example/"));
  expect(checks.map(({ passed }) => passed)).toEqual([
    false,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
  ]);
});

test("reports a manifest request that fails", async () => {
  setGlobal("document", { querySelector: () => ({ href: "/manifest.webmanifest" }) });
  setGlobal("fetch", jest.fn().mockResolvedValue({ ok: false }));
  setGlobal("navigator", { serviceWorker: { ready: Promise.resolve(), controller: null } });
  const checks = await runPwaAudit(
    { newPage: async () => createPage({ response: null, offlineResponse: null }) },
    new URL("https://core.example/"),
  );
  expect(checks[1]).toMatchObject({ name: "Manifest loads", passed: false });
});

test("handles manifest asset collections that are not arrays", async () => {
  setGlobal("document", { querySelector: () => ({ href: "/manifest.webmanifest" }) });
  setGlobal(
    "fetch",
    jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ display: "browser", icons: {}, screenshots: {} }),
    }),
  );
  setGlobal("navigator", { serviceWorker: { ready: Promise.resolve(), controller: null } });
  const page = createPage({ response: null, offlineResponse: null });
  page.title.mockResolvedValue("");
  const checks = await runPwaAudit({ newPage: async () => page }, new URL("https://core.example/"));
  expect(checks[3]).toMatchObject({ name: "Manifest images load", passed: false });
});

test("returns a failed audit check when browser setup throws", async () => {
  const checks = await runPwaAudit(
    {
      newPage: async () => {
        throw new Error("browser unavailable");
      },
    },
    new URL("https://core.example/"),
  );
  expect(checks).toEqual([{ name: "PWA audit run", passed: false, detail: "browser unavailable" }]);
});
