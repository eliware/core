import { expect, test } from "@jest/globals";
import isPublicAddress from "../../../../src/backend/config/public/address.mjs";

test.each(["127.0.0.1", "10.1.2.3", "192.168.1.1", "::1", "fc00::1", "::ffff:c0a8:0101"])(
  "rejects non-public address %s",
  (address) => expect(isPublicAddress(address)).toBe(false),
);
test.each(["8.8.8.8", "2001:4860:4860::8888", "::ffff:808:808"])(
  "accepts public address %s",
  (address) => expect(isPublicAddress(address)).toBe(true),
);
