import { GENRES, GENRE_LABELS } from "../api/schemas";
import type { CatalogSearch } from "../search";

export type SearchChanges = Partial<Record<keyof CatalogSearch, string>>;
export type ChangeOptions = { replace?: boolean };

const CONTROL = "rounded-md border bg-background px-3 py-2 text-sm";

export function CatalogFilters({
  search,
  onChange,
}: {
  search: CatalogSearch;
  onChange: (changes: SearchChanges, options?: ChangeOptions) => void;
}) {
  return (
    <div className="flex flex-wrap gap-4">
      <label className="grid gap-1 text-sm font-medium">
        Titre
        <input
          type="search"
          className={CONTROL}
          value={search.q}
          onChange={(event) => onChange({ q: event.target.value, page: "1" }, { replace: true })}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Genre
        <select
          className={CONTROL}
          value={search.genre}
          onChange={(event) => onChange({ genre: event.target.value, page: "1" })}
        >
          <option value="tous">Tous les genres</option>
          {GENRES.map((genre) => (
            <option key={genre} value={genre}>
              {GENRE_LABELS[genre]}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-medium">
        Tri
        <select
          className={CONTROL}
          value={search.sort}
          onChange={(event) => onChange({ sort: event.target.value, page: "1" })}
        >
          <option value="title">Titre (A → Z)</option>
          <option value="-year">Plus récents</option>
        </select>
      </label>
    </div>
  );
}
