import * as fs from "node:fs";
import * as os from "node:os";
import { resolve } from "node:path";
import loadCatalog from "../service-catalog/load.mjs";
import parseManifest from "./parse.mjs";
import plan from "./plan.mjs";
import inspect from "./inspect.mjs";
import optional from "./optional.mjs";
import readSafe from "./readSafe.mjs";

export default async function router(root, mode, run, host = { fs, os }) {
  const io = host.fs;
  const file = resolve(root, "core-manifest.yaml");
  const source = optional(() => io.lstatSync(file)) && readSafe(io, file, [file]);
  if (!source && mode === "deployment") return null;
  const catalog = loadCatalog(root, (path) => readSafe(io, path, [path]).toString());
  if (!catalog) throw new Error("Missing router catalog.");
  if (!source && mode !== "adopt") throw new Error("Missing router manifest.");
  const manifest =
    !source && mode === "adopt"
      ? {
          host: "review",
          platform: "centos-stream-10",
          interfaces: {},
          dependencies: [],
          services: [],
          files: [],
          obsolete: [],
        }
      : parseManifest(source.toString(), catalog);
  const sources = new Map();
  for (const name of manifest.files) {
    const path = resolve(root, name);
    sources.set(name, readSafe(io, path, [path]));
  }
  if (mode === "validate") return { version: manifest.version, valid: true };
  const observations = await inspect({ manifest, catalog, root, sources, ...host, run });
  const changes = plan(manifest, observations);
  if (mode === "adopt")
    return {
      reviewRequired: true,
      proposals: changes
        .filter((c) => c.state === "unmanaged" || c.state === "obsolete")
        .map(({ kind, name, state }) => ({
          kind,
          name,
          action: state === "obsolete" ? "remove" : "adopt",
        })),
    };
  if (mode === "deployment" && changes.some((c) => c.kind === "host" || c.kind === "platform"))
    throw new Error("Router identity or platform mismatch.");
  return { version: manifest.version, reviewRequired: changes.length > 0, changes };
}
