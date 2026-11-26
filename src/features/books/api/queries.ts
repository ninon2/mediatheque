import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import type { CatalogSearch } from "../search";
import { fetchBook, fetchBooks, fetchBorrowedBy } from "./books";

const all = () => ["books"] as const;

export const bookQueries = {
  all,
  list: (search: CatalogSearch) =>
    queryOptions({
      queryKey: [...all(), "list", search],
      queryFn: () => fetchBooks(search),
      placeholderData: keepPreviousData,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: [...all(), "detail", id],
      queryFn: () => fetchBook(id),
    }),
  borrowedBy: (userId: string) =>
    queryOptions({
      queryKey: [...all(), "borrowedBy", userId],
      queryFn: () => fetchBorrowedBy(userId),
    }),
};
