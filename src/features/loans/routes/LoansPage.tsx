import { useSuspenseQuery } from "@tanstack/react-query";
import { bookQueries, useReturnBook } from "@/features/books";
import { useCurrentUser } from "@/features/auth";
import { Panel } from "@/shared/ui/Panel";
import { LoanRow } from "../components/LoanRow";

export function LoansPage() {
  const user = useCurrentUser();
  const { data: books } = useSuspenseQuery(bookQueries.borrowedBy(user.id));
  const returnBook = useReturnBook(user.id);

  return (
    <Panel title="Mes emprunts">
      {returnBook.isError && (
        <p role="alert" className="text-destructive">
          Le retour a échoué : le livre est revenu dans la liste.
        </p>
      )}
      {books.length === 0 ? (
        <p>Aucun emprunt en cours.</p>
      ) : (
        <ul className="grid gap-2">
          {books.map((book) => (
            <LoanRow key={book.id} book={book} onReturn={() => returnBook.mutate(book.id)} />
          ))}
        </ul>
      )}
    </Panel>
  );
}
