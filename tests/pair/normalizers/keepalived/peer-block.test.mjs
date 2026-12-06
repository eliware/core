import { expect, test } from "@jest/globals";
import normalizePeerBlock from "../../../../src/pair/normalizers/keepalived/peer-block.mjs";

test("normalizes every address in a unicast peer block", () => {
  expect(normalizePeerBlock("unicast_peer {\n  192.0.2.1\n  192.0.2.2\n}\n")).toBe(
    "unicast_peer {\n  <peer-address>\n  <peer-address>\n}\n",
  );
});
