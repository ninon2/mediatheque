import { Link } from "react-router";
import { GenreBadge } from "@/features/books";
import type { Book } from "@/features/books";
import { daysUntil, formatDate, formatDueIn } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export function LoanRow({ book, onReturn }: { book: Book; onReturn: () => void }) {
  const due = book.dueDate;
  const late = due !== null && daysUntil(due) < 0;
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-4">
      <div className="grid gap-1">
        <Link to={`/catalogue/${book.id}`} className="font-semibold underline underline-offset-4">
          {book.title}
        </Link>
        <GenreBadge genre={book.genre} />
        {due && (
          <p className={cn("text-sm", late && "text-red-600")}>
            {late ? "En retard : " : "À rendre "}
            {formatDueIn(due)} ({formatDate(due)})
          </p>
        )}
      </div>
      <Button variant="outline" onClick={onReturn}>
        Rendre
      </Button>
    </li>
  );
}
