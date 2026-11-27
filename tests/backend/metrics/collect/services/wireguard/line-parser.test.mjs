import { expect, test } from "@jest/globals";
import parseWireGuardLine from "../../../../../../src/backend/metrics/collect/services/wireguard/line-parser.mjs";

test("classifies interface and peer dump lines", () => {
  expect(parseWireGuardLine("wg0\tprivate\tpublic\t51820\t0")).toEqual({
    type: "interface",
    name: "wg0",
    values: ["private", "public", "51820", "0"],
  });
  const peer = "wg0\tpublic\tpsk\t(none)\t10.0.0.2/32\t0\t0\t0\t25";
  expect(parseWireGuardLine(peer)).toMatchObject({
    type: "peer",
    name: "wg0",
    values: ["public", "psk", "(none)", "10.0.0.2/32", "0", "0", "0", "25"],
  });
});

test.each(["", "wg0\ttoo\tfew", "wg0\ttoo\tmany\tfields\there\tfor\tclassification"])(
  "ignores unsupported dump line shapes: %s",
  (line) => {
    expect(parseWireGuardLine(line)).toBeNull();
  },
);
