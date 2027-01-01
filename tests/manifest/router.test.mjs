import { expect, jest, test } from "@jest/globals";
import { paired, file, fixture } from "../../test-fixtures/manifest.mjs";
import router from "../../src/manifest/router.mjs";

const run = async () => ({ stdout: "LoadState=loaded\nActiveState=active" });
const read = (host, mode = "plan", exec = run) => router("/lab", mode, exec, host);

test("validates the paired router offline without host queries", async () => {
  const exec = jest.fn();
  await expect(read(fixture(paired), "validate", exec)).resolves.toEqual({
    valid: true,
    version: 1,
  });
  expect(exec).not.toHaveBeenCalled();
});
test("reports all drift classes and produces an empty plan after convergence", async () => {
  const host = fixture();
  host.files.set("/" + file, "private");
  host.files.set("/etc/chrony.conf", "old");
  host.files.set("/etc/named.conf", "secret");
  host.fs.readdirSync = () => ["eth0"];
  const result = await read(host);
  expect(result.changes.map((c) => c.state)).toEqual([
    "obsolete",
    "changed",
    "unmanaged",
    "missing",
  ]);
  expect(await read(host, "adopt")).toEqual({
    reviewRequired: true,
    proposals: [
      { kind: "file", name: "etc/chrony.conf", action: "remove" },
      { kind: "file", name: "etc/named.conf", action: "adopt" },
    ],
  });
  host.files.set("/" + file, host.files.get("/lab/" + file));
  host.files.delete("/etc/chrony.conf");
  host.files.delete("/etc/named.conf");
  host.fs.readdirSync = () => ["eth1", "eth0"];
  expect(await read(host, "deployment")).toEqual({
    version: 1,
    reviewRequired: false,
    changes: [],
  });
});
test("limits adoption to catalog resources without the manifest", async () => {
  const host = fixture();
  host.files.delete("/lab/core-manifest.yaml");
  host.files.set("/etc/secret.key", "sensitive");
  expect(await read(host, "deployment")).toBeNull();
  await expect(read(host)).rejects.toThrow("Missing router manifest");
  expect((await read(host, "adopt")).proposals.map((p) => p.name)).toEqual([file, "frr.service"]);
});
test("rejects missing catalogs and unsafe resolved paths", async () => {
  const host = fixture();
  host.files.delete("/lab/core-catalog.yaml");
  await expect(read(host)).rejects.toThrow("Missing router catalog");
  host.fs.realpathSync = () => "/etc/shadow";
  await expect(read(host)).rejects.toThrow("Unsafe router file");
  host.fs.realpathSync = (p) => p;
  host.fs.statSync = () => ({ isFile: () => false });
  await expect(read(host)).rejects.toThrow("Unsafe router file");
  host.fs.lstatSync = () => {
    throw new Error("denied");
  };
  await expect(read(host)).rejects.toThrow("denied");
});
test("rejects deployment to another host or platform", async () => {
  const host = fixture();
  host.os.hostname = () => "lab-b";
  await expect(read(host, "deployment")).rejects.toThrow("identity");
  host.os.hostname = () => "lab-a";
  host.files.delete("/etc/centos-release");
  await expect(read(host, "deployment")).rejects.toThrow("platform");
});
