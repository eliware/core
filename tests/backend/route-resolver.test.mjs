import { expect, test } from "@jest/globals";
import resolveRoute from "../../src/backend/route-resolver.mjs";

test.each([
  ["/", { root: "public", file: "index.html", contentType: "text/html" }],
  ["/client.js", { root: "public", file: "client.bundle", contentType: "text/javascript" }],
])("resolves the application route %s", (path, expected) => {
  expect(resolveRoute(path)).toEqual(expected);
});

test("returns no route for an unknown path", () => {
  expect(resolveRoute("/private")).toBeNull();
});
