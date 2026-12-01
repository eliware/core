import { expect, jest, test } from "@jest/globals";
import registerAssetRoutes from "../../../src/backend/asset/routes.mjs";

test("registers each supported asset path with the shared handler", () => {
  const server = { all: jest.fn() };
  registerAssetRoutes(server, {});

  expect(server.all.mock.calls.map(([route]) => route)).toEqual([
    "/",
    "/client.js",
    "/styles.css",
    "/manifest.webmanifest",
    "/service-worker.js",
    "/icons/template.svg",
    "/icons/template-maskable.svg",
    "/icons/template-192.png",
    "/icons/template-512.png",
    "/icons/template-maskable-512.png",
    "/screenshots/core-desktop.png",
    "/screenshots/core-mobile.png",
  ]);
  expect(new Set(server.all.mock.calls.map(([, handler]) => handler)).size).toBe(1);
});
