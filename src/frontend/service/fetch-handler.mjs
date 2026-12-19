export default function handleShellFetch(scope, event) {
  const requestUrl = new URL(event.request.url);
  if (event.request.method !== "GET" || requestUrl.origin !== scope.location.origin) return;
  if (
    requestUrl.pathname.startsWith("/api/") ||
    requestUrl.pathname === "/health" ||
    requestUrl.pathname === "/ready"
  )
    return;

  event.respondWith(scope.fetch(event.request, { cache: "no-store" }));
}
