import { expect, test } from "@jest/globals";
import getRequiredRouterFiles from "../../src/preflight-config/profile.mjs";

test("lists the required router files", () => {
  expect(getRequiredRouterFiles()).toContain("etc/chrony.conf");
  expect(getRequiredRouterFiles()).toContain("etc/wireguard/wg0.conf");
});
