import { HttpResponse, http } from "msw";
import type { Book } from "@/features/books";
import type { User } from "@/features/auth";

export const lea: User = { id: "u2", email: "lea@mediatheque.fr", name: "Léa Martin", role: "member" };
export const admin: User = { id: "u1", email: "admin@mediatheque.fr", name: "Camille Admin", role: "admin" };

const INITIAL_BOOKS: Book[] = [
  { id: "1", isbn: "9782266320481", title: "Dune", author: "Frank Herbert", genre: "sf", year: 1965, borrowedBy: null, dueDate: null },
  { id: "2", isbn: "9782070360024", title: "Le Petit Prince", author: "Antoine de Saint-Exupéry", genre: "jeunesse", year: 1943, borrowedBy: null, dueDate: null },
  { id: "3", isbn: "9782070360017", title: "Fondation", author: "Isaac Asimov", genre: "sf", year: 1951, borrowedBy: "u2", dueDate: "2026-12-20" },
  { id: "4", isbn: "9782070360031", title: "L'Étranger", author: "Albert Camus", genre: "roman", year: 1942, borrowedBy: "u2", dueDate: "2026-12-25" },
];

let books: Book[] = structuredClone(INITIAL_BOOKS);
export const resetBooks = () => {
  books = structuredClone(INITIAL_BOOKS);
};

const PER_PAGE_DEFAULT = 8;

export const handlers = [
  http.get("*/api/books", ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get("title:contains")?.toLowerCase();
    const genre = url.searchParams.get("genre");
    const borrowedBy = url.searchParams.get("borrowedBy");
    const sort = url.searchParams.get("_sort");

    let result = books.filter(
      (b) =>
        (!q || b.title.toLowerCase().includes(q)) &&
        (!genre || b.genre === genre) &&
        (!borrowedBy || b.borrowedBy === borrowedBy),
    );
    if (sort) {
      const key = sort.replace(/^-/, "") as keyof Book;
      const dir = sort.startsWith("-") ? -1 : 1;
      result = result.toSorted((a, b) => String(a[key] ?? "").localeCompare(String(b[key] ?? ""), "fr", { numeric: true }) * dir);
    }

    const page = url.searchParams.get("_page");
    if (!page) return HttpResponse.json(result);
    const perPage = Number(url.searchParams.get("_per_page") ?? PER_PAGE_DEFAULT);
    const start = (Number(page) - 1) * perPage;
    return HttpResponse.json({
      data: result.slice(start, start + perPage),
      items: result.length,
      pages: Math.max(1, Math.ceil(result.length / perPage)),
    });
  }),

  http.get("*/api/books/:id", ({ params }) => {
    const book = books.find((b) => b.id === params.id);
    return book ? HttpResponse.json(book) : HttpResponse.json({ error: "not_found" }, { status: 404 });
  }),

  http.post("*/api/books", async ({ request }) => {
    const body = (await request.json()) as Omit<Book, "id" | "borrowedBy" | "dueDate">;
    if (books.some((b) => b.isbn === body.isbn)) {
      return HttpResponse.json({ error: "isbn_taken" }, { status: 409 });
    }
    const book: Book = { ...body, id: String(books.length + 1), borrowedBy: null, dueDate: null };
    books.push(book);
    return HttpResponse.json(book, { status: 201 });
  }),

  http.patch("*/api/books/:id", async ({ params, request }) => {
    const index = books.findIndex((b) => b.id === params.id);
    const current = books[index];
    if (!current) return HttpResponse.json({ error: "not_found" }, { status: 404 });
    const updated = { ...current, ...((await request.json()) as Partial<Book>), id: current.id };
    books[index] = updated;
    return HttpResponse.json(updated);
  }),

  http.post("*/api/login", async ({ request }) => {
    const { email, password } = (await request.json()) as { email: string; password: string };
    if (email === lea.email && password === "lea") return HttpResponse.json(lea);
    if (email === admin.email && password === "admin") return HttpResponse.json(admin);
    return HttpResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }),
];
