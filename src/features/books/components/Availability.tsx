import { formatDate } from "@/shared/lib/format";
import type { Book } from "../api/schemas";

export function Availability({ book }: { book: Pick<Book, "borrowedBy" | "dueDate"> }) {
  if (!book.borrowedBy) return <p className="text-emerald-700">Disponible</p>;
  return (
    <p className="text-muted-foreground">
      Emprunté{book.dueDate ? `, retour prévu le ${formatDate(book.dueDate)}` : ""}
    </p>
  );
}
