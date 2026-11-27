import { expect, test } from "@jest/globals";
import createNotificationAuthor from "../../../../src/backend/deployment/notification/author.mjs";

test("escapes the author name and links it to the repository", () => {
  expect(createNotificationAuthor("@everyone", { url: "https://github.com/eliware/core" })).toEqual(
    { name: "@\u200beveryone", url: "https://github.com/eliware/core" },
  );
});

test("omits author data when the payload has no actor", () => {
  expect(createNotificationAuthor(undefined, null)).toBeUndefined();
});
