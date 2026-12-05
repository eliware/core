import { expect, test } from "@jest/globals";
import isPublicIpv6Policy from "../../../../../src/backend/config/public/address/ipv6-policy.mjs";

test.each([
  "::",
  "::1",
  "fc00::1",
  "fd00::1",
  "fe80::1",
  "2001::1",
  "2001:20::1",
  "2001:db8::1",
  "2002:c000:201::1",
  "3fff::1",
  "5f00::1",
])("rejects non-public IPv6 address %s", (address) =>
  expect(isPublicIpv6Policy(address)).toBe(false),
);

test.each(["2001:4860:4860::8888", "2620:4f:8000::1"])(
  "accepts public IPv6 address %s",
  (address) => expect(isPublicIpv6Policy(address)).toBe(true),
);
