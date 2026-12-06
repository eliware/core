import { expect, test } from "@jest/globals";
import createPairRepo from "../../test-fixtures/core-pair.mjs";
import validateKeepalived from "../../src/pair/keepalived.mjs";

const first = createPairRepo("core1");
const second = createPairRepo("core2");
const node1 = { routerId: "10.0.0.1" };
const node2 = { routerId: "10.0.0.2" };

test("accepts parsed configurations through the public validation entrypoint", () => {
  expect(
    validateKeepalived(
      node1,
      node2,
      first["etc/keepalived/keepalived.conf"],
      second["etc/keepalived/keepalived.conf"],
    ),
  ).toEqual([]);
});

test("ignores braces in comments and quoted instance values", () => {
  const left = `# } vrrp_instance ignored {\n${first["etc/keepalived/keepalived.conf"].replace(
    "state MASTER",
    'state MASTER\n  notify_master "/usr/bin/echo { ignored }" # }',
  )}`;

  expect(validateKeepalived(node1, node2, left, second["etc/keepalived/keepalived.conf"])).toEqual(
    [],
  );
});

test("reports unparseable and missing instances", () => {
  const invalidFirst = "vrrp_instance BROKEN {";
  const missing = "vrrp_instance OTHER { state MASTER }";
  expect(
    validateKeepalived(node1, node2, invalidFirst, second["etc/keepalived/keepalived.conf"])[0],
  ).toContain("parsable");
  const errors = validateKeepalived(
    node1,
    node2,
    first["etc/keepalived/keepalived.conf"],
    missing,
  ).join(" ");
  expect(errors).toContain("instance sets must match");
  expect(errors).toContain("partner is missing");
});

test("rejects a malformed VRRP block", () => {
  const broken = first["etc/keepalived/keepalived.conf"].replace(
    "virtual_router_id 169",
    "virtual_router_id x",
  );
  expect(
    validateKeepalived(node1, node2, broken, second["etc/keepalived/keepalived.conf"]).join(" "),
  ).toContain("matching VRIDs");
});

test("uses empty default Keepalived text when configs are omitted", () => {
  expect(validateKeepalived(node1, node2)).toEqual([
    "Both repos need parsable Keepalived VRRP instances.",
  ]);
});
