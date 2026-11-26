import { z } from "zod";
import { describe, expect, test } from "vitest";
import { BookInputSchema, isValidIsbn13 } from "./schemas";

describe("isValidIsbn13", () => {
  test("accepte un ISBN valide, refuse une clé fausse ou une longueur fausse", () => {
    expect(isValidIsbn13("9782253063339")).toBe(true);
    expect(isValidIsbn13("9782253063338")).toBe(false);
    expect(isValidIsbn13("978225306333")).toBe(false);
    expect(isValidIsbn13("97822530633AB")).toBe(false);
  });
});

describe("BookInputSchema", () => {
  test("messages en français pour un formulaire vide", () => {
    const result = BookInputSchema.safeParse({ isbn: "", title: "  ", author: "", genre: "roman", year: undefined });
    expect(result.success).toBe(false);
    if (result.success) return;
    const { fieldErrors } = z.flattenError(result.error);
    expect(fieldErrors.title).toEqual(["Titre obligatoire"]);
    expect(fieldErrors.author).toEqual(["Auteur obligatoire"]);
    expect(fieldErrors.isbn?.[0]).toBe("L'ISBN compte 13 chiffres");
    expect(fieldErrors.year).toEqual(["Année obligatoire"]);
  });

  test("clé de contrôle invalide", () => {
    const result = BookInputSchema.safeParse({
      isbn: "9782253063338", title: "Les Fourmis", author: "Bernard Werber", genre: "roman", year: 1991,
    });
    expect(result.success).toBe(false);
    if (!result.success) expect(z.flattenError(result.error).fieldErrors.isbn).toEqual(["Clé de contrôle invalide"]);
  });
});
