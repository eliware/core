import { expect, jest, test } from "@jest/globals";
import validateInterface from "../../../src/preflight/wireguard/interface.mjs";

test("requires an interface address and a valid listening port", () => {
  const fail = jest.fn();
  validateInterface(
    new Map([
      ["Address", "192.0.2.1/24"],
      ["ListenPort", "51820"],
    ]),
    fail,
  );
  expect(fail).not.toHaveBeenCalled();
  validateInterface(new Map([["ListenPort", "0"]]), fail);
  expect(fail.mock.calls).toEqual([
    ["Interface Address is required"],
    ["Interface ListenPort must be between 1 and 65535"],
  ]);
});
