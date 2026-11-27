const cachePrefix = "core-shell-";

export default function installOfflineShell(scope) {
  scope.addEventListener("install", (event) => {
    event.waitUntil(scope.skipWaiting());
  });

  scope.addEventListener("activate", (event) => {
    event.waitUntil(
      scope.caches
        .keys()
        .then((names) =>
          Promise.all(
            names
              .filter((name) => name.startsWith(cachePrefix))
              .map((name) => scope.caches.delete(name)),
          ),
        )
        .then(() => scope.clients.claim()),
    );
  });

  scope.addEventListener("fetch", (event) => {
    const requestUrl = new URL(event.request.url);
    if (event.request.method !== "GET" || requestUrl.origin !== scope.location.origin) return;
    if (
      requestUrl.pathname.startsWith("/api/") ||
      requestUrl.pathname === "/health" ||
      requestUrl.pathname === "/ready"
    )
      return;

    event.respondWith(scope.fetch(event.request, { cache: "no-store" }));
  });
}
