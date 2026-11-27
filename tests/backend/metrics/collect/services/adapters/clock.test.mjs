import { expect, test } from "@jest/globals";
import now from "../../../../../../src/backend/metrics/collect/services/adapters/clock.mjs";

test("returns the current time as a Date", () => expect(now()).toEqual(expect.any(Date)));
