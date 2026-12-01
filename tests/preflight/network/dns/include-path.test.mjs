import { expect, test } from "@jest/globals";
import isValidDnsIncludePath from "../../../../src/preflight/network/dns/include-path.mjs";

test.each(["child.zone", "dir/child.zone", "_child.zone"])(
  "accepts a safe include path %s",
  (path) => expect(isValidDnsIncludePath(path)).toBe(true),
);

test.each(["", "../child.zone", "./child.zone", "bad//name", "/absolute.zone", "bad name"])(
  "rejects an unsafe include path %s",
  (path) => expect(isValidDnsIncludePath(path)).toBe(false),
);
