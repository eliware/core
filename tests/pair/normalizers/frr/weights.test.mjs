import { expect, test } from "@jest/globals";
import normalizeFrrWeights from "../../../../src/pair/normalizers/frr/weights.mjs";

test("normalizes HA-specific route weights", () => {
  expect(normalizeFrrWeights("neighbor 10.0.0.101 weight 180")).toBe(
    "neighbor 10.0.0.101 weight <ha-weight>",
  );
});
