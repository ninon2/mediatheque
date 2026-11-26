import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import { ErrorView } from "@/shared/ui/ErrorView";
import { Panel } from "@/shared/ui/Panel";
import { Spinner } from "@/shared/ui/Spinner";
import { bookQueries } from "../api/queries";
import { BookGrid } from "../components/BookGrid";
import { CatalogFilters } from "../components/CatalogFilters";
import type { ChangeOptions, SearchChanges } from "../components/CatalogFilters";
import { Pagination } from "../components/Pagination";
import { DEFAULT_PARAMS, parseCatalogSearch } from "../search";

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const search = parseCatalogSearch(params);
  const { data, error, isPending, isPlaceholderData, refetch } = useQuery(bookQueries.list(search));

  function changeSearch(changes: SearchChanges, { replace = false }: ChangeOptions = {}) {
    setParams(
      (previous) => {
        for (const [key, value] of Object.entries(changes)) {
          if (value === "" || value === DEFAULT_PARAMS[key]) previous.delete(key);
          else previous.set(key, value);
        }
        return previous;
      },
      { replace },
    );
  }

  return (
    <Panel title="Catalogue">
      <CatalogFilters search={search} onChange={changeSearch} />
      {isPending ? (
        <Spinner />
      ) : error ? (
        <ErrorView message="Impossible de charger le catalogue." onRetry={() => void refetch()} />
      ) : (
        <>
          <p>
            {data.items} livre{data.items > 1 ? "s" : ""}
          </p>
          <div className={isPlaceholderData ? "opacity-50" : undefined}>
            <BookGrid books={data.data} />
          </div>
          <Pagination
            page={search.page}
            pages={data.pages}
            onPage={(page) => changeSearch({ page: String(page) })}
          />
        </>
      )}
    </Panel>
  );
}
