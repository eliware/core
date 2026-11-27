import { expect, test } from "@jest/globals";
import renderDataTable from "../../../src/frontend/render/data-table.mjs";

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

function document() {
  return { createElement: (tag) => element(tag) };
}

function descendants(root, tag) {
  return [
    ...(root.tag === tag ? [root] : []),
    ...root.children.flatMap((child) => descendants(child, tag)),
  ];
}

test("renders parsed nested rows as labeled HTML table cells", () => {
  const doc = document();
  const parent = element("main");
  renderDataTable(doc, parent, "routes", [
    { destination: "10.0.0.0/8", gateway: { address: "10.0.0.1" }, active: true },
  ]);
  expect(descendants(parent, "th").map((cell) => cell.text)).toEqual([
    "destination",
    "gateway address",
    "active",
  ]);
  expect(descendants(parent, "td").map((cell) => cell.text)).toEqual([
    "10.0.0.0/8",
    "10.0.0.1",
    "true",
  ]);
});

test("renders primitive, empty, and null values without raw objects", () => {
  const parent = element("main");
  renderDataTable(document(), parent, "neighbors", [
    "one",
    { address: null, extra: ["a", "b"], nested: { hidden: {} }, objects: [{ name: "nested" }] },
  ]);
  const values = descendants(parent, "td").map((cell) => cell.text);
  expect(values).toContain("one");
  expect(values).toContain("a, b");
  expect(values.filter((value) => value === "—")).toHaveLength(6);
});

test("limits large tables and skips empty records", () => {
  const parent = element("main");
  renderDataTable(document(), parent, "empty", []);
  expect(parent.children).toHaveLength(0);
  renderDataTable(
    document(),
    parent,
    "large",
    Array.from({ length: 501 }, (_, index) => ({ index })),
  );
  expect(descendants(parent, "p")[0].text).toBe("Showing 500 of 501 records.");
  expect(descendants(parent, "tbody")[0].children).toHaveLength(500);
});
