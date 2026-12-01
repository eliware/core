import { expect, test } from "@jest/globals";
import validateKeepalived from "../../../src/preflight/structured/keepalived.mjs";

test("checks VRRP fields, addresses, and priority", () => {
  const files = ["etc/keepalived/notify.sh"];
  const valid =
    "vrrp_instance VI { state MASTER\ninterface enX0\nvirtual_router_id 1\npriority 101\nunicast_src_ip 10.0.0.1\nunicast_peer { 10.0.0.2 }\nvirtual_ipaddress { 10.0.0.254/24 }\nnotify_master /etc/keepalived/notify.sh\n}";
  expect(validateKeepalived("etc/keepalived/keepalived.conf", valid, files)).toEqual([]);
  expect(
    validateKeepalived(
      "etc/keepalived/keepalived.conf",
      valid.replace("10.0.0.254/24", "invalid-address"),
      files,
    ).join(" "),
  ).toContain("has an invalid virtual address");
  expect(
    validateKeepalived(
      "etc/keepalived/keepalived.conf",
      "vrrp_instance bad { priority 999 }",
      [],
    ).join(" "),
  ).toContain("has an invalid priority");
  expect(
    validateKeepalived("etc/keepalived/keepalived.conf", "vrrp_instance broken {", []).join(" "),
  ).toContain("no VRRP instances are defined");
});

test("checks declared, tracked, and notification scripts", () => {
  const scripts = `vrrp_script check.dns { script "/eliware/router/scripts/check.sh" }
vrrp_instance VI { state MASTER
interface enX0
virtual_router_id 1
priority 101
unicast_src_ip 10.0.0.1
unicast_peer { 10.0.0.2 }
virtual_ipaddress { 10.0.0.254/24 }
track_script { check.dns }
notify_master /etc/keepalived/missing.sh
}`;
  expect(validateKeepalived("etc/keepalived/keepalived.conf", scripts, []).join(" ")).toContain(
    "referenced scripts/check.sh script is missing",
  );
  expect(validateKeepalived("etc/keepalived/keepalived.conf", scripts, []).join(" ")).toContain(
    "referenced etc/keepalived/missing.sh script is missing",
  );
  expect(
    validateKeepalived(
      "etc/keepalived/keepalived.conf",
      scripts.replace('vrrp_script check.dns { script "/eliware/router/scripts/check.sh" }\n', ""),
      [],
    ).join(" "),
  ).toContain("tracked script check.dns is not defined");
});
