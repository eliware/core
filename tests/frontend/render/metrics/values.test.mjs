import { expect, test } from "@jest/globals";
import renderMetricValues from "../../../../src/frontend/render/metrics/values.mjs";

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

test("renders scalar metrics and DNS zones through metric renderers", () => {
  const target = element("article");
  renderMetricValues({ createElement: element }, target, {
    type: "dns-zones",
    values: { zoneCount: 1, zones: [{ name: "example.test.", recordCount: 0 }] },
  });
  expect(target.children.map(({ tag, class: className }) => [tag, className])).toEqual([
    ["dl", "stat-grid"],
    ["details", "zone-details"],
  ]);
});
