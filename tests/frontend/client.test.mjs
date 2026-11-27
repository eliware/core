import { expect, jest, test } from "@jest/globals";
import renderHome from "../../src/frontend/client.mjs";
function element() {
  return {
    dataset: {},
    children: [],
    append(child) {
      this.children.push(child);
    },
    replaceChildren() {
      this.children = [];
    },
    classList: { toggle: jest.fn() },
  };
}

function dashboardDocument() {
  const selectors = [
    "[data-status]",
    "[data-health-list]",
    "[data-health-empty]",
    "[data-metrics-list]",
    "[data-metrics-empty]",
    "[data-metrics-checked-at]",
    "[data-health-summary]",
    "[data-state-dot]",
    "[data-checked-at]",
    "[data-deployment-state]",
    "[data-deployment-start]",
    "[data-deployment-step]",
    "[data-deployment-result]",
    "[data-step-list]",
    "[data-ha-state]",
  ];
  const elements = Object.fromEntries(selectors.map((selector) => [selector, element()]));
  return {
    elements,
    querySelector: (selector) => elements[selector] ?? null,
    createElement: (tag) => Object.assign(element(), { tag }),
  };
}

async function flushStatusRequest() {
  await Promise.resolve();
  await Promise.resolve();
}

test("fetches dashboard state and schedules refreshes", async () => {
  const document = dashboardDocument();
  const fetcher = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({}),
  });
  const setIntervalFn = jest.fn(() => "timer");
  expect(renderHome(document, { fetcher, setIntervalFn })).toBe("timer");
  await flushStatusRequest();
  expect(fetcher).toHaveBeenCalledWith("/api/status", { cache: "no-store" });
  expect(setIntervalFn).toHaveBeenCalledWith(expect.any(Function), 30_000);
  expect(document.elements["[data-status]"].textContent).toContain("Updated");
});

test("does not overlap status requests", async () => {
  const document = dashboardDocument();
  const results = [];
  const fetcher = jest.fn(
    () =>
      new Promise((resolve) => {
        results.push(resolve);
      }),
  );
  let poll;
  renderHome(document, { fetcher, setIntervalFn: (callback) => (poll = callback) });
  poll();
  expect(fetcher).toHaveBeenCalledTimes(1);
  results[0]({ ok: true, json: async () => ({}) });
  await flushStatusRequest();
  poll();
  expect(fetcher).toHaveBeenCalledTimes(2);
  results[1]({ ok: true, json: async () => ({}) });
  await flushStatusRequest();
});

test("reports failed requests and tolerates a missing status label", async () => {
  const document = dashboardDocument();
  delete document.elements["[data-status]"];
  renderHome(document, {
    fetcher: async () => ({ ok: false }),
    setIntervalFn: () => undefined,
  });
  await flushStatusRequest();
  renderHome(document, {
    fetcher: async () => ({ ok: true, json: async () => ({}) }),
    setIntervalFn: () => undefined,
    now: () => new Date("invalid"),
  });
  await flushStatusRequest();
  document.elements["[data-status]"] = element();
  renderHome(document, {
    fetcher: async () => ({ ok: true, json: async () => ({}) }),
    setIntervalFn: () => undefined,
    now: () => new Date("invalid"),
  });
  await flushStatusRequest();
  expect(document.elements["[data-status]"].textContent).toBe("Updated —");
});

test("renders a status update when the clock returns no value", async () => {
  const document = dashboardDocument();
  renderHome(document, {
    fetcher: async () => ({ ok: true, json: async () => ({}) }),
    setIntervalFn: () => undefined,
    now: () => undefined,
  });
  await flushStatusRequest();
});

test("handles null responses and browser default polling functions", async () => {
  jest.useFakeTimers({ now: new Date("2026-11-18T12:00:00.000Z") });
  const document = dashboardDocument();
  const fetcher = jest.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    json: async () => null,
  });
  renderHome(document);
  await flushStatusRequest();
  expect(fetcher).toHaveBeenCalledWith("/api/status", { cache: "no-store" });
  jest.clearAllTimers();
  fetcher.mockRestore();
  jest.useRealTimers();
});

test("navigates service pages and renders the router pair state", async () => {
  const document = dashboardDocument();
  const buttons = ["overview", "dns"].map((view) =>
    Object.assign(element(), { dataset: { view } }),
  );
  let click;
  const listeners = {};
  const navigation = Object.assign(element(), {
    addEventListener: (_event, callback) => {
      click = callback;
    },
    querySelectorAll: () => buttons,
  });
  const panels = ["overview", "dns"].map((view) =>
    Object.assign(element(), { dataset: { viewPanel: view } }),
  );
  Object.assign(document.elements, {
    "[data-navigation]": navigation,
    "[data-page-title]": element(),
    "[data-router-cards]": element(),
    "[data-map-local]": element(),
    "[data-map-peer]": element(),
    "[data-peer-refresh]": element(),
    "[data-stale-banner]": element(),
  });
  document.querySelectorAll = (selector) => (selector === "[data-view-panel]" ? panels : []);
  globalThis.location = { hash: "#/overview" };
  globalThis.addEventListener = jest.fn((event, callback) => {
    listeners[event] = callback;
  });
  const fetcher = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      health: { status: "healthy", units: [] },
      metrics: { checkedAt: "2026-11-26T12:00:00.000Z", components: [] },
      routers: {
        refreshIntervalMs: 60_000,
        routers: [
          {
            name: "Router A",
            local: true,
            reachable: true,
            status: { health: { units: [] }, metrics: { components: [] } },
          },
          {
            name: "Router B",
            local: false,
            configured: true,
            reachable: false,
            checkedAt: "2026-11-26T12:00:00.000Z",
            lastSuccessAt: "2026-11-26T11:59:00.000Z",
            dataAgeMs: 60_000,
            error: "Peer timeout",
            status: null,
          },
          {
            local: false,
            configured: false,
            reachable: false,
            lastSuccessAt: "2026-11-26T11:58:00.000Z",
            status: {},
          },
          { name: "Reachable peer", local: false, configured: true, reachable: true },
          { local: false, configured: false, reachable: false },
        ],
      },
      deployment: { status: "idle", steps: [] },
    }),
  });
  renderHome(document, {
    fetcher,
    setIntervalFn: () => undefined,
  });
  await flushStatusRequest();
  expect(document.elements["[data-page-title]"].textContent).toBe("Overview");
  expect(document.elements["[data-map-local]"].textContent).toBe("Router A");
  expect(document.elements["[data-router-cards]"].children).toHaveLength(5);
  expect(document.elements["[data-map-peer]"].textContent).toBe("Router B");
  expect(document.elements["[data-router-cards]"].children[0].children[1].textContent).toContain(
    "0 seconds old",
  );
  expect(document.elements["[data-peer-refresh]"].textContent).toBe("Refreshes every 60 seconds");
  expect(document.elements["[data-router-cards]"].children[1].children[1].textContent).toContain(
    "60 seconds old",
  );
  expect(document.elements["[data-router-cards]"].children[2].children[1].textContent).toContain(
    "0 seconds old",
  );
  expect(document.elements["[data-router-cards]"].children[2].children[2].textContent).toContain(
    "0 managed services",
  );
  expect(document.elements["[data-router-cards]"].children[3].children).toHaveLength(2);
  expect(document.elements["[data-router-cards]"].children[4].children[1].textContent).toBe(
    "No peer status received",
  );
  click({ target: { closest: () => buttons[1] } });
  expect(document.elements["[data-page-title]"].textContent).toBe("DNS");
  listeners.hashchange();
  await flushStatusRequest();
  expect(fetcher).toHaveBeenCalledTimes(2);
  click({ target: { closest: () => null } });
  globalThis.location.hash = "#/unknown";
  listeners.hashchange();
  await flushStatusRequest();
  listeners.pageshow();
  await flushStatusRequest();
  expect(fetcher).toHaveBeenCalledTimes(4);
  expect(document.elements["[data-page-title]"].textContent).toBe("Overview");
  delete globalThis.location;
  delete globalThis.addEventListener;
});

test("handles an empty peer list in the overview", async () => {
  const document = dashboardDocument();
  document.elements["[data-router-cards]"] = element();
  delete document.elements["[data-ha-state]"];
  const navigation = Object.assign(element(), {
    addEventListener: jest.fn(),
    querySelectorAll: () => [],
  });
  const panels = [Object.assign(element(), { dataset: { viewPanel: "overview" } })];
  document.querySelectorAll = (selector) => (selector === "[data-view-panel]" ? panels : []);
  Object.assign(document.elements, {
    "[data-navigation]": navigation,
    "[data-map-peer]": element(),
    "[data-peer-refresh]": element(),
  });
  document.querySelectorAll = (selector) =>
    selector === "[data-view-panel]"
      ? [Object.assign(element(), { dataset: { viewPanel: "overview" } })]
      : [];
  globalThis.location = { hash: "#" };
  globalThis.addEventListener = jest.fn();
  renderHome(document, {
    fetcher: async () => ({
      ok: true,
      json: async () => ({ health: { units: [] }, metrics: { components: [] } }),
    }),
    setIntervalFn: () => undefined,
  });
  await flushStatusRequest();
  expect(document.elements["[data-router-cards]"].children).toHaveLength(0);
  expect(document.elements["[data-map-peer]"].textContent).toBe("Peer router");
  expect(document.elements["[data-peer-refresh]"].textContent).toBe("Peer link is not configured");
  delete document.elements["[data-map-peer]"];
  delete document.elements["[data-peer-refresh]"];
  renderHome(document, {
    fetcher: async () => ({
      ok: true,
      json: async () => ({ routers: { routers: [] } }),
    }),
    setIntervalFn: () => undefined,
  });
  await flushStatusRequest();
  document.elements["[data-peer-refresh]"] = element();
  renderHome(document, {
    fetcher: async () => ({
      ok: true,
      json: async () => ({
        routers: { routers: [{ local: false, configured: true, reachable: false }] },
      }),
    }),
    setIntervalFn: () => undefined,
  });
  await flushStatusRequest();
  expect(document.elements["[data-peer-refresh]"].textContent).toBe("Refreshes every 45 seconds");
  delete globalThis.location;
  delete globalThis.addEventListener;
});
