import { expect, test } from "@jest/globals";
import validateDeclaredScripts from "../../../src/preflight/structured/declared-scripts.mjs";

const file = "etc/keepalived/keepalived.conf";

test("checks managed and Keepalived script declarations", () => {
  const text = 'vrrp_script check { script "/eliware/router/scripts/check.sh" }';
  expect(validateDeclaredScripts(file, text, ["scripts/check.sh"])).toEqual([]);
  expect(validateDeclaredScripts(file, text, [])).toEqual([
    `FAIL ${file}: referenced scripts/check.sh script is missing.`,
  ]);
});

test("ignores script declarations outside managed paths", () => {
  expect(validateDeclaredScripts(file, "vrrp_script system { script /usr/bin/true }", [])).toEqual(
    [],
  );
});
