import { expect, test } from "@jest/globals";
import renderRouters from "../../../src/frontend/render/routers.mjs";

function element() {
  return {
    children: [],
    append(child) {
      this.children.push(child);
    },
    replaceChildren() {
      this.children = [];
    },
  };
}

function dashboard() {
  const selectors = [
    "[data-router-cards]",
    "[data-map-local]",
    "[data-map-peer]",
    "[data-peer-refresh]",
    "[data-ha-state]",
  ];
  const elements = Object.fromEntries(selectors.map((selector) => [selector, element()]));
  return {
    elements,
    querySelector: (selector) => elements[selector] ?? null,
    createElement: (tag) => Object.assign(element(), { tag }),
  };
}

test("renders router cards, map labels, peer age, and service totals", () => {
  const document = dashboard();
  renderRouters(document, {
    refreshIntervalMs: 60_000,
    routers: [
      {
        name: "Router A",
        local: true,
        reachable: true,
        checkedAt: "2026-11-26T12:00:00.000Z",
        dataAgeMs: 1_000,
        status: { health: { units: [] }, metrics: { components: [] } },
      },
      {
        name: "Router B",
        local: false,
        configured: true,
        reachable: false,
        lastSuccessAt: "2026-11-26T11:59:00.000Z",
        dataAgeMs: 60_000,
        error: "Peer timeout",
      },
      { local: false, configured: false, reachable: false, status: {} },
      { name: "Reachable peer", local: false, configured: true, reachable: true },
      { local: false, configured: false, reachable: false },
      {
        local: false,
        configured: true,
        reachable: false,
        lastSuccessAt: "2026-11-26T11:58:00.000Z",
      },
    ],
  });

  expect(document.elements["[data-map-local]"].textContent).toBe("Router A");
  expect(document.elements["[data-router-cards]"].children).toHaveLength(6);
  expect(document.elements["[data-map-peer]"].textContent).toBe("Router B");
  expect(document.elements["[data-peer-refresh]"].textContent).toBe("Refreshes every 60 seconds");
  expect(document.elements["[data-router-cards]"].children[0].children[1].textContent).toContain(
    "1 seconds old",
  );
  expect(document.elements["[data-router-cards]"].children[1].children[1].textContent).toContain(
    "60 seconds old",
  );
  expect(document.elements["[data-router-cards]"].children[2].children[2].textContent).toContain(
    "0 managed services",
  );
  expect(document.elements["[data-router-cards]"].children[3].children).toHaveLength(2);
  expect(document.elements["[data-router-cards]"].children[4].children[1].textContent).toBe(
    "No peer status received",
  );
  expect(document.elements["[data-router-cards]"].children[5].children[1].textContent).toContain(
    "0 seconds old",
  );
});

test("renders empty and missing peer states and tolerates missing map elements", () => {
  const document = dashboard();
  renderRouters(document, { routers: [] });
  expect(document.elements["[data-router-cards]"].children).toHaveLength(0);
  expect(document.elements["[data-map-local]"].textContent).toBe("Local router");
  expect(document.elements["[data-map-peer]"].textContent).toBe("Peer router");
  expect(document.elements["[data-peer-refresh]"].textContent).toBe("Peer link is not configured");

  const sparseDocument = {
    querySelector: (selector) => (selector === "[data-router-cards]" ? element() : null),
    createElement: document.createElement,
  };
  expect(() =>
    renderRouters(sparseDocument, {
      routers: [
        { local: true, reachable: true },
        { local: false, configured: true, reachable: false },
      ],
    }),
  ).not.toThrow();
  expect(() => renderRouters(document, undefined)).not.toThrow();
});

test("uses default refresh timing and renders router check status", () => {
  const document = dashboard();
  renderRouters(document, {
    routers: [
      { local: true, reachable: true, checkedAt: "2026-11-18T12:00:00.000Z" },
      { local: false, configured: true, reachable: false },
    ],
  });
  expect(document.elements["[data-peer-refresh]"].textContent).toBe("Refreshes every 45 seconds");
  expect(document.elements["[data-router-cards]"].children[0].children[1].textContent).toContain(
    "Status checked ",
  );
  expect(document.elements["[data-router-cards]"].children[1].children[1].textContent).toBe(
    "No peer status received",
  );
});

test("marks old replies stale and displays degraded status and events", () => {
  const document = dashboard();
  const status = {
    health: { status: "unhealthy" },
    availability: { groups: [], recent: [], dhcp: { units: [] }, endpoints: [], drift: {} },
  };
  const row = { reachable: true, status };
  renderRouters(document, { routers: [row, { ...row, dataAgeMs: 100000 }] });
  const cards = document.elements["[data-router-cards]"].children;
  expect(cards[0].children[0].children[2].textContent).toBe("degraded");
  expect(cards[1].children[0].children[2].textContent).toBe("stale");
});

test("allows pages without router cards", () => renderRouters({ querySelector: () => null }));
