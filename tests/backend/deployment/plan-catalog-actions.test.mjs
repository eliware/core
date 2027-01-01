import { expect, jest, test } from "@jest/globals";
import planCatalogActions from "../../../src/backend/deployment/plan-catalog-actions.mjs";

const catalog = {
  components: [
    {
      configPaths: ["etc/named.conf", "var/named/**"],
      action: { operation: "reload", unit: "named.service" },
    },
  ],
};

test("plans actions for changed catalog paths", async () => {
  const run = jest.fn().mockResolvedValue({ stdout: "M\0etc/named.conf\0M\0README.md\0" });

  await expect(
    planCatalogActions({ catalog, repositoryPath: "/router", previousCommit: "abc", run }),
  ).resolves.toEqual([{ operation: "reload-or-restart", unit: "named.service" }]);
  expect(run).toHaveBeenCalledWith("git", ["diff", "--name-status", "-z", "abc", "HEAD", "--"], {
    cwd: "/router",
    encoding: "utf8",
  });
});

test.each(["R100", "C100"])(
  "selects both owners when Git reports a %s path pair",
  async (status) => {
    const movedCatalog = {
      components: [
        { configPaths: ["etc/named.conf"], action: { operation: "reload", unit: "named.service" } },
        {
          configPaths: ["etc/dns/named.conf"],
          action: { operation: "restart", unit: "unbound.service" },
        },
      ],
    };
    const run = jest
      .fn()
      .mockResolvedValue({ stdout: `${status}\0etc/named.conf\0etc/dns/named.conf\0` });
    await expect(
      planCatalogActions({
        catalog: movedCatalog,
        repositoryPath: "/router",
        previousCommit: "abc",
        run,
      }),
    ).resolves.toEqual(
      movedCatalog.components.map(({ action }) => ({ ...action, operation: "reload-or-restart" })),
    );
  },
);

test("returns no action when changed paths do not match", async () => {
  const run = jest.fn().mockResolvedValue({});
  await expect(
    planCatalogActions({ catalog, repositoryPath: "/router", previousCommit: "abc", run }),
  ).resolves.toEqual([]);
});

test.each([
  "package-lock.json",
  "npm-shrinkwrap.json",
  "node_modules/@eliware/core/bin/core-web.mjs",
  "etc/systemd/system/core.service.d/env.conf",
])("selects the external Core restart for %s", async (file) => {
  const run = async () => ({ stdout: "M\0" + file + "\0" });
  const actions = await planCatalogActions({ catalog, run });
  expect(actions.filter((action) => action.unit)).toEqual([
    { unit: "core.service", operation: "restart" },
  ]);
});

test("reloads BIND once for multiple zones and ignores catalog metadata", async () => {
  const run = async () => ({ stdout: "M\0var/named/a\0M\0var/named/b\0M\0core-catalog.yaml\0" });
  const unrelated = {
    configPaths: ["etc/frr/**"],
    action: { unit: "frr.service", operation: "restart" },
  };
  expect(
    await planCatalogActions({ catalog: { components: [...catalog.components, unrelated] }, run }),
  ).toEqual([{ operation: "reload-or-restart", unit: "named.service" }]);
});
