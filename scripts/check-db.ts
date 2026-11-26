import { readFileSync } from "node:fs";
import { z } from "zod";
import { BookSchema } from "../src/features/books/api/schemas.ts";

const file = process.argv[2] ?? "db.json";
const db: { books: unknown[] } = JSON.parse(readFileSync(file, "utf8"));

let valid = 0;
let refused = 0;
for (const [index, book] of db.books.entries()) {
  const result = BookSchema.safeParse(book);
  if (result.success) {
    valid++;
  } else {
    refused++;
    console.error(`Livre n°${index + 1} refusé :\n${z.prettifyError(result.error)}\n`);
  }
}
console.log(`${file} : ${valid} livres valides, ${refused} refusés`);
