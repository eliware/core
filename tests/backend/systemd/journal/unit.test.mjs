import { expect, test } from "@jest/globals";
import matchJournalUnit from "../../../../src/backend/systemd/journal/unit.mjs";

test("matches monitored units across journal fields and message prefixes", () => {
  expect(
    matchJournalUnit({ UNIT: "named.service" }, "Stopped Name Server.", ["named.service"]),
  ).toBe("named.service");
  expect(
    matchJournalUnit({ OBJECT_SYSTEMD_UNIT: ["sshd.service"] }, "Started Secure Shell.", [
      "sshd.service",
    ]),
  ).toBe("sshd.service");
  expect(
    matchJournalUnit({ _SYSTEMD_UNIT: "chronyd.service" }, "time sync", ["chronyd.service"]),
  ).toBe("chronyd.service");
  expect(matchJournalUnit({}, "frr.service: Started", ["frr.service"])).toBe("frr.service");
  expect(matchJournalUnit({}, "unrelated", ["named.service"])).toBeUndefined();
});
