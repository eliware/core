import { expect, test } from "@jest/globals";
import operation from "../../src/backend/operation.mjs";
test("keeps concurrent deployments separate", async () => {
  const ids = await Promise.all(
    ["one", "two"].map((id) =>
      operation(id, async () => {
        await Promise.resolve();
        return operation();
      }),
    ),
  );
  expect(ids).toEqual(["one", "two"]);
  expect(operation()).toBeUndefined();
});
