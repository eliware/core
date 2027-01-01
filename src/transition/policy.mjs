import { isIPv4 } from "node:net";
import { hostname } from "node:os";
import loadCatalog from "../service-catalog/load.mjs";
import parseManifest from "../manifest/parse.mjs";
import checkPath from "../sops/path.mjs";

function requireValid(condition) {
  if (!condition) throw new Error("Invalid transition policy.");
}

function prefix(value) {
  if (typeof value !== "string") return false;
  const [address, length, ...other] = value.split("/");
  if (!isIPv4(address) || other.length || !/^([89]|[12]\d|3[01])$/u.test(length)) return false;
  const [a, b, c, d] = address.split(".").map(Number);
  const privateRange =
    a === 10 ||
    (a === 172 && b >= 16 && b <= 31 && Number(length) >= 12) ||
    (a === 192 && b === 168 && Number(length) >= 16);
  return privateRange && ((a * 256 + b) * 65536 + c * 256 + d) % 2 ** (32 - Number(length)) === 0;
}

export default function policy(io, name, host = hostname().split(".")[0]) {
  const base = "/etc/eliware/core";
  const read = (path) => {
    checkPath(io, path, true);
    return io.readFileSync(path, "utf8");
  };
  const catalog = loadCatalog(base, read);
  const manifest = parseManifest(read(base + "/core-manifest.yaml"), catalog);
  const { version, router, peer, groups, ...extra } = JSON.parse(read(base + "/transitions.json"));
  requireValid(
    version === 1 &&
      !Object.keys(extra).length &&
      router === host &&
      router === manifest.host &&
      peer === manifest.peer &&
      manifest.services.includes("keepalived.service"),
  );
  const names = new Set(),
    addresses = new Set();
  let edge = false,
    selected;
  for (const group of groups) {
    const { id, members, route, ...unknown } = group;
    requireValid(
      !Object.keys(unknown).length &&
        typeof id === "string" &&
        /^[a-z][a-z0-9-]{0,31}$/u.test(id) &&
        !names.has(id),
    );
    names.add(id);
    requireValid(Array.isArray(members) && members.length > 0 && members.length <= 16);
    const bindings = members.map((pair) => {
      const [role, address] = pair;
      requireValid(
        Array.isArray(pair) &&
          pair.length === 2 &&
          ["lan", "wan"].includes(role) &&
          Object.hasOwn(manifest.interfaces, role) &&
          isIPv4(address) &&
          !addresses.has(address),
      );
      addresses.add(address);
      return [manifest.interfaces[role], address];
    });
    if (route !== undefined) {
      requireValid(
        !edge &&
          prefix(route) &&
          manifest.interfaces.tunnel === "wg0" &&
          ["conntrackd.service", "wg-quick@wg0.service"].every((unit) =>
            manifest.services.includes(unit),
          ),
      );
      edge = true;
    }
    if (name === id)
      selected = {
        bindings,
        route,
        wan: manifest.interfaces.wan,
        lan: manifest.interfaces.lan,
        frr: manifest.services.includes("frr.service"),
        peer: manifest.peer,
      };
  }
  if (name === null) {
    requireValid(names.size > 0);
    return { router, peer, groups, interfaces: manifest.interfaces, services: manifest.services };
  }
  requireValid(selected);
  return selected;
}
