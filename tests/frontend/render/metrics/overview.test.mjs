import { expect, test } from "@jest/globals";
import renderMetricOverview from "../../../../src/frontend/render/metrics/overview.mjs";

function element(tag) {
  return {
    tag,
    dataset: {},
    children: [],
    append(...children) {
      this.children.push(...children);
    },
    replaceChildren() {
      this.children = [];
    },
    set className(value) {
      this.class = value;
    },
    set textContent(value) {
      this.text = value;
    },
  };
}

test("renders health tiles with the first numeric value", () => {
  const summary = element("section");
  renderMetricOverview({ createElement: element }, summary, [
    { name: "WAN", status: "healthy", values: { interfaces: 2, up: 2 } },
  ]);
  expect(summary.children[0]).toMatchObject({
    class: "summary-tile",
    dataset: { state: "healthy" },
  });
  expect(summary.children[0].children.map(({ text }) => text)).toEqual([
    "healthy",
    "WAN",
    "interfaces: 2",
  ]);
});

test("renders the empty service state", () => {
  const summary = element("section");
  renderMetricOverview({ createElement: element }, summary, []);
  expect(summary.children[0].text).toBe("No service metrics are configured.");
});

test("shows nested metric totals in overview tiles", () => {
  const summary = element("section");
  renderMetricOverview({ createElement: element }, summary, [
    { name: "Routes", status: "healthy", values: { totals: { routes: 12 } } },
  ]);
  expect(summary.children[0].children.map(({ text }) => text)).toEqual([
    "healthy",
    "Routes",
    "routes: 12",
  ]);
});
