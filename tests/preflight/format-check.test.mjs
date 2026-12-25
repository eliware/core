import { expect, jest, test } from "@jest/globals";
import checkRepositoryFormatting from "../../src/preflight/format-check.mjs";

test("runs the format check with npm", () => {
  const run = jest.fn().mockReturnValue({ status: 0 });

  expect(checkRepositoryFormatting("/router", { run })).toEqual({ ok: true });
  expect(run).toHaveBeenCalledWith("npm", ["run", "format:check"], {
    cwd: "/router",
    encoding: "utf8",
    maxBuffer: 4 * 1024 * 1024,
  });
});

test.each([{ status: 1 }, { error: new Error("missing npm") }])(
  "reports a failed format command",
  (result) => {
    expect(checkRepositoryFormatting("/router", { run: () => result })).toEqual({
      ok: false,
    });
  },
);
