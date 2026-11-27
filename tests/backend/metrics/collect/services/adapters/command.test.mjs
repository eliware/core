import { expect, test } from "@jest/globals";
import run from "../../../../../../src/backend/metrics/collect/services/adapters/command.mjs";

test("runs commands with the promisified command runner", async () => {
  await expect(run(process.execPath, ["-e", "process.stdout.write('ok')"])).resolves.toMatchObject({
    stdout: "ok",
  });
});
