import { expect, test } from "vitest";
import { safeRedirect } from "./redirect";

test("n'accepte que les chemins internes", () => {
  expect(safeRedirect("/emprunts")).toBe("/emprunts");
  expect(safeRedirect("https://example.com")).toBe("/catalogue");
  expect(safeRedirect("//example.com")).toBe("/catalogue");
  expect(safeRedirect(null)).toBe("/catalogue");
});
