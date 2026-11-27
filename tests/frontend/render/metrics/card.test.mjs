import { expect, test } from "@jest/globals";
import renderMetricCard from "../../../../src/frontend/render/metrics/card.mjs";

function element(tag) {
  return {
    tag,
    children: [],
    append(...children) {
      this.children.push(...children);
    },
    set className(value) {
      this.class = value;
    },
    set textContent(value) {
      this.text = value;
    },
  };
}

function descendants(root, tag) {
  return [
    ...(root.tag === tag ? [root] : []),
    ...root.children.flatMap((child) => descendants(child, tag)),
  ];
}

test("renders service stats, metric rows, and DNS zone records", () => {
  const document = { createElement: element };
  const target = element("main");
  renderMetricCard(document, target, {
    name: "DNS",
    type: "dns-zones",
    status: "healthy",
    routerName: "Router A",
    values: {
      zoneCount: 1,
      records: [{ name: "www.example.test.", type: "A" }],
      zones: [{ name: "example.test.", recordCount: 1, records: [{ name: "www.example.test." }] }],
    },
  });
  expect(target.children).toHaveLength(1);
  expect(descendants(target, "dt").map(({ text }) => text)).toEqual(["zoneCount"]);
  expect(descendants(target, "summary").map(({ text }) => text)).toEqual([
    "example.test. · 1 records",
  ]);
  expect(descendants(target, "td").map(({ text }) => text)).toContain("www.example.test.");
});
