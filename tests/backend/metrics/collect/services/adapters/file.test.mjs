import { expect, test } from "@jest/globals";
import { fileURLToPath } from "node:url";
import readFile from "../../../../../../src/backend/metrics/collect/services/adapters/file.mjs";

test("reads a file with the promise based file reader", async () => {
  await expect(readFile(fileURLToPath(import.meta.url), "utf8")).resolves.toContain("reads a file");
});
