import { expect, test } from "@jest/globals";
import createPairRepo from "../../../test-fixtures/core-pair.mjs";
import parseFrr from "../../../src/pair/frr-parser.mjs";
import validateFrrWeights from "../../../src/pair/frr/weights.mjs";

function parsedPair() {
  const left = parseFrr(createPairRepo("core1")["etc/frr/frr.conf"]);
  const right = parseFrr(createPairRepo("core2")["etc/frr/frr.conf"]);
  return [left, right];
}

test("accepts reciprocal route preferences", () => {
  expect(validateFrrWeights(...parsedPair())).toEqual([]);
});

test("rejects changed weights that do not reverse the neighbor ranking", () => {
  const left = parsedPair()[0];
  const right = parseFrr(
    createPairRepo("core2")
      ["etc/frr/frr.conf"].replace("neighbor 10.0.0.10 weight 300", "neighbor 10.0.0.10 weight 250")
      .replace("neighbor 10.0.0.20 weight 200", "neighbor 10.0.0.20 weight 150"),
  );
  expect(validateFrrWeights(left, right)).toContain(
    "FRR weight differences must express reciprocal high availability preferences.",
  );
});

test("ignores unchanged baseline peers when checking reciprocal preferences", () => {
  const leftConfig = createPairRepo("core1")
    ["etc/frr/frr.conf"].replace(
      "neighbor 10.0.0.10 weight 300",
      "neighbor 10.0.0.10 weight 300\n neighbor 10.0.0.30 remote-as 65200\n neighbor 10.0.0.30 weight 100",
    )
    .replace(
      "neighbor 10.0.0.20 weight 200",
      "neighbor 10.0.0.20 weight 200\n neighbor 10.0.0.31 remote-as 65200\n neighbor 10.0.0.31 weight 100",
    );
  const rightConfig = createPairRepo("core2")
    ["etc/frr/frr.conf"].replace(
      "neighbor 10.0.0.10 weight 300",
      "neighbor 10.0.0.10 weight 200\n neighbor 10.0.0.30 remote-as 65200\n neighbor 10.0.0.30 weight 100",
    )
    .replace(
      "neighbor 10.0.0.20 weight 200",
      "neighbor 10.0.0.20 weight 300\n neighbor 10.0.0.31 remote-as 65200\n neighbor 10.0.0.31 weight 100",
    );
  expect(validateFrrWeights(parseFrr(leftConfig), parseFrr(rightConfig))).toEqual([]);
});

test("allows HA-specific preferences across external neighbors", () => {
  const preferences = createPairRepo("core2")
    ["etc/frr/frr.conf"].replace(
      " neighbor 10.0.0.10 remote-as 65200",
      " neighbor 10.0.0.30 remote-as 65200\n neighbor 10.0.0.10 remote-as 65200",
    )
    .replace(
      " neighbor 10.0.0.10 weight 300",
      " neighbor 10.0.0.30 weight 250\n neighbor 10.0.0.10 weight 200",
    )
    .replace(" neighbor 10.0.0.20 remote-as 65200", " neighbor 10.0.0.20 remote-as 65200")
    .replace("neighbor 10.0.0.20 weight 200", "neighbor 10.0.0.20 weight 300");
  const leftConfig = createPairRepo("core1")["etc/frr/frr.conf"].replace(
    " neighbor 10.0.0.20 weight 200",
    " neighbor 10.0.0.20 weight 200\n neighbor 10.0.0.30 remote-as 65200\n neighbor 10.0.0.30 weight 250",
  );
  expect(validateFrrWeights(parseFrr(leftConfig), parseFrr(preferences))).toEqual([]);
});

test("rejects route preference maps with different neighbor keys", () => {
  const [leftConfig] = [createPairRepo("core1")["etc/frr/frr.conf"]];
  const rightConfig = createPairRepo("core2")["etc/frr/frr.conf"].replace(
    "neighbor 10.0.0.20 weight 200",
    "neighbor 10.0.0.21 weight 200",
  );
  expect(validateFrrWeights(parseFrr(leftConfig), parseFrr(rightConfig))).toContain(
    "FRR route preference weights must cover the same neighbors on both routers.",
  );
});
