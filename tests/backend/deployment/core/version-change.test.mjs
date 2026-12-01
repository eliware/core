import { expect, jest, test } from "@jest/globals";
import hasCoreVersionChanged from "../../../../src/backend/deployment/core/version-change.mjs";

test("detects an installed version change", async () => {
  const readVersion = jest.fn().mockResolvedValue("16.0.1");
  await expect(hasCoreVersionChanged("16.0.0", readVersion, "/router/core")).resolves.toBe(true);
  expect(readVersion).toHaveBeenCalledWith("/router/core");
});

test.each([
  [undefined, "16.0.1"],
  ["16.0.0", undefined],
  ["16.0.0", "16.0.0"],
])("does not detect a change from %s to %s", async (previousVersion, installedVersion) => {
  await expect(
    hasCoreVersionChanged(previousVersion, jest.fn().mockResolvedValue(installedVersion), "/core"),
  ).resolves.toBe(false);
});
