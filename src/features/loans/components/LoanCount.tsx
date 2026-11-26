import { useQuery } from "@tanstack/react-query";
import { bookQueries } from "@/features/books";

export function LoanCount({ userId }: { userId: string }) {
  const { data } = useQuery(bookQueries.borrowedBy(userId));
  return data ? <span aria-label="nombre d'emprunts">{data.length}</span> : null;
}
