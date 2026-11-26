import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useParams } from "react-router";
import { HttpError } from "@/shared/api/http";
import { formatDueIn } from "@/shared/lib/format";
import { Button } from "@/shared/ui/button";
import { useAuthStore } from "@/features/auth";
import { useBorrowBook } from "../api/mutations";
import { bookQueries } from "../api/queries";
import { Availability } from "../components/Availability";
import { GenreBadge } from "../components/GenreBadge";

const BORROW_ERRORS: Record<string, string> = {
  already_borrowed: "Quelqu'un vient d'emprunter ce livre.",
  loan_limit: "Vous avez déjà 3 emprunts : rendez un livre d'abord.",
};

function borrowErrorMessage(error: unknown): string {
  if (error instanceof HttpError && error.code && error.code in BORROW_ERRORS) {
    return BORROW_ERRORS[error.code] ?? "";
  }
  return "L'emprunt a échoué, réessayez.";
}

function BookDetails({ id }: { id: string }) {
  const { data: book } = useSuspenseQuery(bookQueries.detail(id));
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  const borrow = useBorrowBook();

  return (
    <article className="grid justify-items-start gap-3">
      <Link to="/catalogue" className="underline underline-offset-4">
        &lt;- Retour au catalogue
      </Link>
      <h1 className="text-2xl font-semibold">{book.title}</h1>
      <GenreBadge genre={book.genre} />
      <p>
        {book.author}, {book.year}
      </p>
      <Availability book={book} />

      {user && book.borrowedBy === user.id && book.dueDate && (
        <p>Vous avez emprunté ce livre : à rendre {formatDueIn(book.dueDate)}.</p>
      )}
      {!book.borrowedBy &&
        (user ? (
          <Button disabled={borrow.isPending} onClick={() => borrow.mutate({ id: book.id, userId: user.id })}>
            {borrow.isPending ? "Emprunt…" : "Emprunter"}
          </Button>
        ) : (
          <Link
            to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
            className="underline underline-offset-4"
          >
            Se connecter pour emprunter
          </Link>
        ))}
      {borrow.isError && (
        <p role="alert" className="text-destructive">
          {borrowErrorMessage(borrow.error)}
        </p>
      )}
    </article>
  );
}

export function BookPage() {
  const { bookId } = useParams();
  if (!bookId) throw new Error("Paramètre bookId manquant");
  return <BookDetails id={bookId} />;
}
