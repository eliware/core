import { expect, test } from "@jest/globals";
import selectHealthUnits from "../../../src/backend/integrations/health-units.mjs";

test("selects unique catalog and configured health units", () => {
  expect(
    selectHealthUnits({
      catalog: {
        components: [{ health: { unit: "named.service" } }, { health: { unit: "named.service" } }],
      },
      healthUnits: ["core.service", "named.service"],
    }),
  ).toEqual(["named.service", "core.service"]);
});

test("returns no health units when none are configured", () => {
  expect(selectHealthUnits({})).toEqual([]);
});
