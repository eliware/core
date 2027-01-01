export default function fixture() {
  const router = "age1" + "a".repeat(58);
  const recovery = "age1" + "b".repeat(58);
  const encrypted = "ENC[AES256_GCM,data:a,iv:b,tag:c,type:str]";
  const age = [router, recovery].map((recipient) => ({
    recipient,
    enc: "-----BEGIN AGE ENCRYPTED FILE-----\nAAAA\n-----END AGE ENCRYPTED FILE-----\n",
  }));
  const document = {
    data: encrypted,
    sops: { age, version: "3.13.3", lastmodified: "2027-01-01T00:00:00Z", mac: encrypted },
  };
  const policy = {
    host: "a",
    router,
    recovery,
    minimum: 1,
    files: ["rsa-private", "environment", "kea-password"],
  };
  const payload = {
    host: "a",
    generation: 1,
    files: { "rsa-private": "synthetic", environment: "PORT=9300", "kea-password": "example" },
  };
  const records = new Map([
    ["/etc/eliware/core/secret-policy.json", JSON.stringify(policy)],
    ["/etc/eliware/age/identity.txt", "fixture"],
  ]);
  const modes = new Map();
  const fs = {
    existsSync: (path) => records.has(path),
    realpathSync: (path) => path,
    lstatSync(path) {
      const file = records.has(path);
      if (
        !file &&
        (path.endsWith("kea-api-password") || (path.includes(".") && !path.endsWith("/.ssh")))
      )
        throw Object.assign(new Error(), { code: "ENOENT" });
      return {
        uid: 0,
        nlink: 1,
        mode: 0o600,
        gid: path === "/etc/kea" ? 99 : 0,
        isFile: () => file,
        isDirectory: () => !file,
      };
    },
    openSync: (path) => path,
    closeSync() {},
    fsyncSync() {},
    fchownSync() {},
    fchmodSync: (path, mode) => modes.set(path, mode),
    writeFileSync: (path, value) => records.set(path, value),
    readFileSync: (path) => records.get(path),
    renameSync(from, to) {
      records.set(to, records.get(from));
      modes.set(to, modes.get(from));
      records.delete(from);
    },
    unlinkSync: (path) => records.delete(path),
  };
  const revision = "a".repeat(40);
  return {
    document,
    payload,
    records,
    modes,
    fs,
    policy,
    revision,
    host: "a",
    source: JSON.stringify(document),
    decrypt: () => JSON.stringify(payload),
    ancestor() {},
  };
}
