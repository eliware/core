import { expect, jest, test } from "@jest/globals";
import collectServiceMetric from "../../../../src/backend/metrics/collect/services.mjs";

test("rejects unsupported service metric types", async () => {
  await expect(collectServiceMetric({ type: "unknown" })).rejects.toThrow(
    "Unsupported service metric type",
  );
});

test("collects DNS zones through the service coordinator", async () => {
  const readDirectory = jest
    .fn()
    .mockResolvedValue([{ name: "db.example.test", isDirectory: () => false }]);
  const readFile = jest.fn().mockResolvedValue("$ORIGIN example.test.\n@ IN A 192.0.2.10\n");
  const result = await collectServiceMetric(
    { type: "dns-zones", path: "/etc/named/zones" },
    { readDirectory, readFile },
  );
  expect(readDirectory).toHaveBeenCalledWith("/etc/named/zones");
  expect(readFile).toHaveBeenCalledTimes(1);
  expect(result).toEqual({
    zoneCount: 1,
    recordCount: 1,
    zones: [
      {
        name: "example.test.",
        file: "db.example.test",
        recordCount: 1,
        records: [{ name: "example.test.", type: "A", ttl: null, class: "IN", data: "192.0.2.10" }],
      },
    ],
  });
});
