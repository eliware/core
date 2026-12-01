import { expect, test } from "@jest/globals";
import validateShellHeaderAndQuotes from "../../../../src/preflight/text/shell/header-and-quotes.mjs";

test("normalizes continued lines and accepts a shell interpreter", () => {
  expect(validateShellHeaderAndQuotes("check.sh", "#!/bin/bash\necho \\\n  ok\n")).toEqual({
    errors: [],
    normalized: "#!/bin/bash\necho   ok\n",
  });
});

test("reports an unclosed quote and missing interpreter", () => {
  expect(validateShellHeaderAndQuotes("check.sh", "echo 'open\n").errors).toEqual([
    "FAIL check.sh: quoted string is not closed.",
    "FAIL check.sh: a shell interpreter line is required.",
  ]);
});
