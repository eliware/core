import { test, expect } from "@jest/globals";
import render from "../../../src/frontend/render/availability.mjs";
test("shows inferred readiness separately from probe observations", () => {
  const lines = [];
  const card = { append: (item) => lines.push(item.textContent) };
  const document = { createElement: () => ({ append: card.append }) };
  const report = {
    groups: [
      { id: "lan", ready: true },
      { id: "edge", ready: false },
    ],
    maintenance: "held",
    routing: { established: 1 },
    dhcp: { units: ["healthy"], leases: 1 },
    endpoints: [{ present: true, handshakeAgeMs: 100 }, { present: false }],
    secretsAvailable: true,
    drift: { state: "current", active: "a", desired: "a", installed: "a" },
    recent: [
      { steps: [{ operation: "tunnel", offsetMs: 10 }], connectivity: "observed", totalMs: 30 },
    ],
  };
  render(document, card, report);
  expect(lines.join(" ")).toContain("Total 30 ms");
  expect(lines.join(" ")).toContain("Readiness unconfirmed");
});
