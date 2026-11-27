import { expect, test } from "@jest/globals";
import parseHaproxyDirective from "../../../../../src/preflight/text/haproxy/directive/parser.mjs";

test("parses directive names and arguments", () => {
  expect(parseHaproxyDirective("bind 0.0.0.0:443 ssl crt /etc/haproxy.pem", 7)).toEqual({
    value: "bind 0.0.0.0:443 ssl crt /etc/haproxy.pem",
    line: 7,
    name: "bind",
    arguments: ["0.0.0.0:443", "ssl", "crt", "/etc/haproxy.pem"],
  });
});
