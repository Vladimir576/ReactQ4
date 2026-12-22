import { useEffect, useState } from "react";
import { Outlet, useSearchParams } from "react-router-dom";
import { getCharacters, type CharacterPage } from "../../api";
import CharacterList from "../../components/CharacterList/CharacterList";
import Pagination from "../../components/Pagination/Pagination";
import SearchInput from "../../components/SearchInput/SearchInput";
import styles from "./CatalogPage.module.css";

type CatalogResult = {
  key: string;
  data?: CharacterPage;
  error?: string;
};

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const search = searchParams.get("search") ?? "";
  const searchQuery = search.trim().toLowerCase();

  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const [result, setResult] = useState<CatalogResult | null>(null);

  const isDebouncing = searchQuery !== debouncedSearch;
  const requestKey = `${page}:${debouncedSearch}`;

  useEffect(() => {
    if (!isDebouncing) return;

    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [searchQuery, isDebouncing]);

  useEffect(() => {
    if (isDebouncing) return;

    const controller = new AbortController();

    getCharacters(page, debouncedSearch, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({ key: requestKey, data });
        }
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            error:
              requestError instanceof Error
                ? requestError.message
                : "Something went wrong.",
          });
        }
      });

    return () => controller.abort();
  }, [page, debouncedSearch, isDebouncing, requestKey]);

  const currentResult =
    !isDebouncing && result?.key === requestKey ? result : null;

  const data = currentResult?.data ?? null;
  const error = currentResult?.error ?? "";
  const loading = currentResult === null;

  function updateSearch(value: string) {
    const nextParams = new URLSearchParams();

    if (value.trim()) nextParams.set("search", value);

    setSearchParams(nextParams, { replace: true });
  }

  function updatePage(nextPage: number) {
    const nextParams = new URLSearchParams();

    nextParams.set("page", String(nextPage));

    if (search) nextParams.set("search", search);

    setSearchParams(nextParams);
  }

  return (
    <section className={styles.page}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>The collection</p>
        <h1>Find your character</h1>
        <p className={styles.description}>
          Browse the people, aliens, and oddities of the multiverse.
        </p>
      </div>

      <SearchInput value={search} onChange={updateSearch} />

      <div className={styles.columns}>
        <div>
          <CharacterList
            characters={data?.results ?? []}
            count={data?.info.count ?? 0}
            loading={loading}
            error={error}
          />

          {!loading && !error && data && data.info.pages > 1 && (
            <Pagination
              page={page}
              totalPages={data.info.pages}
              onChange={updatePage}
            />
          )}
        </div>

        <aside className={styles.details} aria-label="Character details">
          <Outlet />
        </aside>
      </div>
    </section>
  );
}