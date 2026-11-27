import { expect, test } from "@jest/globals";
import resolveLocalScriptPath from "../../../src/preflight/structured/local-script-path.mjs";

test("maps managed repository and Keepalived paths to repository paths", () => {
  expect(resolveLocalScriptPath("/eliware/router/scripts/check.sh")).toBe("scripts/check.sh");
  expect(resolveLocalScriptPath("/etc/keepalived/notify.sh")).toBe("etc/keepalived/notify.sh");
  expect(resolveLocalScriptPath("/usr/bin/true")).toBeUndefined();
});
