import { jest } from "@jest/globals";

const descriptors = new Map();

export function setPwaGlobal(name, value) {
  descriptors.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
  Object.defineProperty(globalThis, name, { configurable: true, value });
}

export function restorePwaGlobals() {
  for (const [name, descriptor] of descriptors) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else delete globalThis[name];
  }
  descriptors.clear();
}

export function createPwaAuditPage({
  response = { ok: () => true },
  offlineResponse = { ok: () => true },
} = {}) {
  return {
    goto: jest.fn().mockResolvedValue(response),
    evaluate: jest.fn((callback, value) => callback(value)),
    reload: jest.fn().mockResolvedValueOnce(response).mockResolvedValueOnce(offlineResponse),
    setOfflineMode: jest.fn(),
    title: jest.fn().mockResolvedValue("Core"),
  };
}
