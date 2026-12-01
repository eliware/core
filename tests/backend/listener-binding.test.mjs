import { expect, test } from "@jest/globals";
import createListenerBinding from "../../src/backend/listener-binding.mjs";

test("binds a listener to its configured port on loopback", () => {
  expect(createListenerBinding(9300)).toEqual({ port: 9300, host: "127.0.0.1" });
});
