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
    "[data-stale-banner]",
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
  document.querySelectorAll = () => [];
  const listeners = {};
  const navigation = Object.assign(element(), {
    addEventListener: jest.fn(),
    querySelectorAll: () => [],
  });
  document.elements["[data-navigation]"] = navigation;
  const previousLocation = globalThis.location;
  const previousListener = globalThis.addEventListener;
  globalThis.location = { hash: "#/overview" };
  globalThis.addEventListener = (event, callback) => {
    listeners[event] = callback;
  };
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
  listeners.hashchange();
  await flushStatusRequest();
  listeners.pageshow();
  await flushStatusRequest();
  expect(fetcher).toHaveBeenCalledTimes(3);
  if (previousLocation === undefined) delete globalThis.location;
  else globalThis.location = previousLocation;
  if (previousListener === undefined) delete globalThis.addEventListener;
  else globalThis.addEventListener = previousListener;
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

test("refreshes status without a stale banner", async () => {
  const document = dashboardDocument();
  delete document.elements["[data-stale-banner]"];
  renderHome(document, {
    fetcher: async () => ({ ok: true, json: async () => ({}) }),
    setIntervalFn: () => undefined,
  });
  await flushStatusRequest();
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
