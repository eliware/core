import readSafe from "./readSafe.mjs";
import optional from "./optional.mjs";
import { resolve } from "node:path";
import findAffectedComponents from "../service-catalog/affected-components.mjs";
import approved from "./approved.mjs";

function compare(actual, expected) {
  return actual === expected ? "current" : "changed";
}

export default async function inspect({ manifest, catalog, root, sources, fs, os, run }) {
  const rows = [];
  const add = (kind, name, state) => rows.push({ kind, name, state });
  add("host", manifest.host, compare(os.hostname(), manifest.host));
  const release = optional(() => fs.readFileSync("/etc/centos-release", "utf8"));
  add("platform", manifest.platform, compare(/^CentOS Stream release 10\b/u.test(release), true));
  const devices = new Set(fs.readdirSync("/sys/class/net"));
  for (const [role, device] of Object.entries(manifest.interfaces))
    add("interface", role, devices.has(device) ? "current" : "missing");
  for (const name of manifest.dependencies) {
    try {
      await run("rpm", ["-q", "--", name], { timeout: 10000 });
      add("package", name, "current");
    } catch (error) {
      if (error.code !== 1) throw error;
      add("package", name, "missing");
    }
  }
  const units = new Set(catalog.components.map((c) => c.health.unit));
  for (const unit of units) {
    let stdout;
    try {
      ({ stdout } = await run(
        "systemctl",
        ["show", "--property=LoadState,ActiveState", "--", unit],
        { timeout: 10000 },
      ));
    } catch (error) {
      if (error.code !== 4) throw error;
      stdout = error.stdout;
    }
    const missing = /^LoadState=not-found$/mu.test(stdout);
    add(
      "service",
      unit,
      missing ? "missing" : compare(/^ActiveState=active$/mu.test(stdout), true),
    );
  }
  const candidates = catalog.components.flatMap((c) => c.configPaths.filter(approved));
  for (const name of [
    "etc/frr/frr.conf",
    "etc/frr/daemons",
    "etc/kea/kea-dhcp4.conf",
    "etc/kea/kea-dhcp6.conf",
    "etc/kea/kea-ctrl-agent.conf",
    "etc/haproxy/haproxy.cfg",
    "etc/keepalived/keepalived.conf",
    "etc/named.conf",
    "etc/chrony.conf",
    "etc/sysconfig/iptables",
    "etc/sysconfig/ip6tables",
  ]) {
    if (findAffectedComponents(catalog, [name]).length) candidates.push(name);
  }
  for (const file of new Set([...manifest.files, ...manifest.obsolete, ...candidates])) {
    const path = "/" + file;
    const data = optional(() => readSafe(fs, path, [path, resolve(root, file)]));
    add(
      "file",
      file,
      data === undefined ? "missing" : compare(sources.get(file)?.equals(data), true),
    );
  }
  return rows;
}
