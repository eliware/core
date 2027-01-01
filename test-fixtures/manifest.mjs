export const file = "etc/frr/frr.conf";
export const unit = "frr.service";
export const catalog = {
  version: 1,
  components: [
    {
      id: "frr",
      name: "Routing",
      configPaths: ["etc/frr/**", "etc/named.conf", "etc/secret.key"],
      health: { type: "systemd", unit },
      action: { type: "systemd", unit, operation: "reload" },
    },
  ],
};
export const standalone = {
  version: 1,
  platform: "centos-stream-10",
  host: "lab-a",
  peer: null,
  interfaces: { wan: "eth1", lan: "eth0" },
  dependencies: ["frr"],
  files: [file],
  services: [unit],
  secrets: ["peer-token"],
  obsolete: ["etc/chrony.conf"],
};
export const paired = { ...standalone, peer: "lab-b" };

export function fixture(value = standalone) {
  const files = new Map([
    ["/lab/core-manifest.yaml", JSON.stringify(value)],
    ["/lab/core-catalog.yaml", JSON.stringify(catalog)],
    ["/lab/" + file, "desired"],
    ["/etc/centos-release", "CentOS Stream release 10"],
    ["/" + file, "desired"],
  ]);
  function get(path) {
    if (!files.has(path)) throw Object.assign(new Error("private"), { code: "ENOENT" });
    return files.get(path);
  }
  return {
    files,
    fs: {
      lstatSync: get,
      realpathSync(path) {
        get(path);
        return path;
      },
      statSync: () => ({ isFile: () => true }),
      readFileSync: (path, encoding) => (encoding ? get(path) : Buffer.from(get(path))),
      readdirSync: () => ["eth0", "eth1"],
    },
    os: { hostname: () => "lab-a" },
  };
}
