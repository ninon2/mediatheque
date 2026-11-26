import { describe, expect, test } from "vitest";
import { DEFAULT_PARAMS, parseCatalogSearch } from "./search";

describe("parseCatalogSearch", () => {
  test("URL vide : valeurs par défaut", () => {
    expect(parseCatalogSearch(new URLSearchParams())).toEqual({ q: "", genre: "tous", sort: "title", page: 1 });
    expect(DEFAULT_PARAMS).toEqual({ q: "", genre: "tous", sort: "title", page: "1" });
  });

  test("valeurs invalides remplacées par les défauts", () => {
    const params = new URLSearchParams("genre=poesie&page=-3&sort=prix");
    expect(parseCatalogSearch(params)).toEqual({ q: "", genre: "tous", sort: "title", page: 1 });
  });

  test("valeurs valides conservées, page convertie en nombre", () => {
    const params = new URLSearchParams("q=  dune &genre=sf&sort=-year&page=2");
    expect(parseCatalogSearch(params)).toEqual({ q: "dune", genre: "sf", sort: "-year", page: 2 });
  });
});
