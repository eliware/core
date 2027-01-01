import { expect, test } from "@jest/globals";
import { fixture, file } from "../../test-fixtures/manifest.mjs";
import router from "../../src/manifest/router.mjs";
const run = async () => ({ stdout: "LoadState=loaded\nActiveState=active" });
const read = (host, mode = "plan", exec = run) => router("/lab", mode, exec, host);

test("distinguishes missing resources from failed inspection", async () => {
  const host = fixture();
  host.files.delete("/" + file);
  const absent = async (command) => {
    throw { code: command === "rpm" ? 1 : 4, stdout: "LoadState=not-found" };
  };
  expect((await read(host, "plan", absent)).changes.map((c) => c.state)).toEqual([
    "missing",
    "missing",
    "missing",
  ]);
  const denied = async () => {
    throw Error("denied");
  };
  await expect(read(host, "plan", denied)).rejects.toThrow("denied");
  await expect(read(host, "plan", (cmd) => (cmd === "rpm" ? run() : denied()))).rejects.toThrow(
    "denied",
  );
});
