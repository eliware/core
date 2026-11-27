import { expect, test } from "@jest/globals";
import renderDnsZones from "../../../../src/frontend/render/metrics/zones.mjs";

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

test("renders DNS zones and their resource records", () => {
  const document = { createElement: element };
  const target = element("article");
  renderDnsZones(document, target, [
    {
      name: "example.test.",
      recordCount: 1,
      records: [{ name: "www.example.test.", type: "A" }],
    },
  ]);
  expect(descendants(target, "summary").map(({ text }) => text)).toEqual([
    "example.test. · 1 records",
  ]);
  expect(descendants(target, "td").map(({ text }) => text)).toContain("www.example.test.");
});

test("renders empty record lists and empty zone collections", () => {
  const document = { createElement: element };
  const target = element("article");
  renderDnsZones(document, target, [{ name: "empty.test.", recordCount: 0 }]);
  expect(descendants(target, "summary").map(({ text }) => text)).toEqual([
    "empty.test. · 0 records",
  ]);
  renderDnsZones(document, target);
  expect(target.children).toHaveLength(1);
});
