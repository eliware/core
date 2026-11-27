import { expect, test } from "@jest/globals";
import parseTcpEndpoint from "../../../src/backend/config/port.mjs";

test.each([undefined, "9300", "09300", 9300])("accepts TCP endpoint value %s", (value) => {
  expect(parseTcpEndpoint(value)).toBe(9300);
});

test.each(["NaN", "0", "65536", "1.5", "1e3", " 1000 ", "+1000", "", true])(
  "rejects invalid TCP endpoint value %s",
  (value) => {
    expect(() => parseTcpEndpoint(value)).toThrow(
      "Set the TCP endpoint value to an integer from 1 through 65535",
    );
  },
);
