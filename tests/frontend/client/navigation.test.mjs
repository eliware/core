import { expect, jest, test } from "@jest/globals";
import renderNavigation from "../../../src/frontend/client/navigation.mjs";

function element(dataset = {}) {
  return {
    dataset,
    hidden: false,
    textContent: "",
    classList: { toggle: jest.fn() },
  };
}

test("activates views, updates browser hashes, and notifies the client", () => {
  const buttons = [element({ view: "overview" }), element({ view: "dns" })];
  let click;
  const navigation = {
    addEventListener: (_event, handler) => {
      click = handler;
    },
    querySelectorAll: () => buttons,
  };
  const title = element();
  const panels = [element({ viewPanel: "overview" }), element({ viewPanel: "dns" })];
  const document = {
    querySelector: (selector) =>
      selector === "[data-navigation]"
        ? navigation
        : selector === "[data-page-title]"
          ? title
          : null,
    querySelectorAll: () => panels,
  };
  const listeners = {};
  const previousLocation = globalThis.location;
  const previousListener = globalThis.addEventListener;
  globalThis.location = { hash: "#/dns" };
  globalThis.addEventListener = (event, handler) => {
    listeners[event] = handler;
  };
  const onHashChange = jest.fn();
  renderNavigation(document, onHashChange);
  expect(title.textContent).toBe("DNS");
  expect(panels.map(({ hidden }) => hidden)).toEqual([true, false]);
  click({ target: { closest: () => buttons[0] } });
  expect(globalThis.location.hash).toBe("/overview");
  globalThis.location.hash = "#/unknown";
  listeners.hashchange();
  expect(title.textContent).toBe("Overview");
  expect(onHashChange).toHaveBeenCalledTimes(1);
  click({ target: { closest: () => null } });
  if (previousLocation === undefined) delete globalThis.location;
  else globalThis.location = previousLocation;
  if (previousListener === undefined) delete globalThis.addEventListener;
  else globalThis.addEventListener = previousListener;
});

test("returns when the document has no navigation", () => {
  expect(renderNavigation({ querySelector: () => null }, jest.fn())).toBeUndefined();
});

test("supports pages without a title and a browser without hash events", () => {
  const previousLocation = globalThis.location;
  const previousListener = globalThis.addEventListener;
  delete globalThis.addEventListener;
  globalThis.location = { hash: "#" };
  const button = element({ view: "overview" });
  const panels = [element({ viewPanel: "overview" })];
  let click;
  renderNavigation(
    {
      querySelector: (selector) =>
        selector === "[data-navigation]"
          ? {
              addEventListener: (_event, handler) => {
                click = handler;
              },
              querySelectorAll: () => [button],
            }
          : null,
      querySelectorAll: () => panels,
    },
    jest.fn(),
  );
  expect(panels[0].hidden).toBe(false);
  click({ target: { closest: () => button } });
  if (previousLocation === undefined) delete globalThis.location;
  else globalThis.location = previousLocation;
  if (previousListener !== undefined) globalThis.addEventListener = previousListener;
});
