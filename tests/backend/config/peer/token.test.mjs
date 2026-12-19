import { expect, jest, test } from "@jest/globals";
import resolvePeerToken from "../../../../src/backend/config/peer/token.mjs";

test("supports the existing environment token and the private SOPS source", () => {
  const read = jest.fn(() => ({ token: "private" }));
  expect(resolvePeerToken({ CORE_PEER_TOKEN: "legacy" }, read)).toBe("legacy");
  expect(resolvePeerToken({}, read)).toBeUndefined();
  expect(resolvePeerToken({ CORE_PEER_TOKEN_SOURCE: "sops" }, read)).toBe("private");
  expect(read).toHaveBeenCalledTimes(1);
  expect(() => resolvePeerToken({ CORE_PEER_TOKEN_SOURCE: "other" }, read)).toThrow();
  expect(() =>
    resolvePeerToken({ CORE_PEER_TOKEN_SOURCE: "sops", CORE_PEER_TOKEN: "legacy" }, read),
  ).toThrow();
});
