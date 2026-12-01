import { expect, test } from "@jest/globals";
import parseWireguard from "../../../src/preflight/wireguard/parse.mjs";

test("parses sections and preserves repeated settings", () => {
  expect(parseWireguard("[Interface]\nAddress=10.0.0.1/24 # lan\nAddress=10.0.1.1/24\n")).toEqual({
    sections: [
      {
        type: "interface",
        settings: [
          { key: "Address", value: "10.0.0.1/24" },
          { key: "Address", value: "10.0.1.1/24" },
        ],
      },
    ],
    errors: [],
  });
});

test("reports malformed settings and settings outside a section", () => {
  expect(parseWireguard("Address=10.0.0.1/24\n[Interface]\nbad line\n").errors).toEqual([
    "invalid WireGuard setting Address=10.0.0.1/24",
    "invalid WireGuard setting bad line",
  ]);
});
