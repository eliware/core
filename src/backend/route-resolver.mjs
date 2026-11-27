import resolvePublicAsset from "./routes/assets.mjs";

export default function resolveRoute(path) {
  if (path === "/") return { root: "public", file: "index.html", contentType: "text/html" };
  if (path === "/client.js")
    return { root: "public", file: "client.bundle", contentType: "text/javascript" };
  return resolvePublicAsset(path);
}
