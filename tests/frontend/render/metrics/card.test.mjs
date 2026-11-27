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

test("renders service stats, metric rows, and router labels", () => {
  const document = { createElement: element };
  const target = element("main");
  renderMetricCard(document, target, {
    name: "DNS",
    type: "firewall",
    status: "healthy",
    routerName: "Router A",
    values: {
      records: [{ name: "www.example.test.", type: "A" }],
    },
  });
  expect(target.children).toHaveLength(1);
  expect(descendants(target, "td").map(({ text }) => text)).toContain("www.example.test.");
  expect(descendants(target, "span").map(({ text }) => text)).toContain("Router A");
});
