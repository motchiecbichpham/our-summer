import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { fetchCaseStudies, fetchDevices } from "../api/caseStudies";
import {
  type CaseStudySummary,
  type DeviceOption,
  type Paginated,
} from "../api/types";
import {
  CaseStudyCard,
  CaseStudyCardSkeleton,
  CaseStudyToolbar,
} from "../components/cases";
import { PageShell } from "../components/layout";
import { useI18n } from "../i18n";
import { Button, Callout, Pagination } from "../components/ui";
import {
  emptyQuery,
  hasSearchOrFilters,
  parseListQuery,
  toSearch,
  withChanges,
  type ListQuery,
} from "../lib/caseStudyQuery";

const PAGE_SIZE = 12;
const SKELETON_COUNT = 6;

/** Result of the most recent finished request, tagged with the query/attempt it was for. */
type LoadResult =
  | { key: string; data: Paginated<CaseStudySummary> }
  | { key: string; error: string };

type LoadState =
  | { status: "loading"; previous: Paginated<CaseStudySummary> | null }
  | { status: "loaded"; data: Paginated<CaseStudySummary> }
  | { status: "error"; message: string };

/** Home page: the case study list with search and filters. */
export function HomePage() {
  const { t, lang } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();

  // The URL is the source of truth for search, filters and page.
  const query = useMemo(
    () => parseListQuery(new URLSearchParams(location.search)),
    [location.search],
  );
  const search = toSearch(query);
  const filtersKey = toSearch({ ...query, page: 1 });
  const { page } = query;

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);
  const [devices, setDevices] = useState<DeviceOption[] | null>(null);
  const requestKey = `${search}:${lang}:${attempt}`;

  // Loading whenever the last finished request was for a different query or attempt.
  let state: LoadState;
  if (result?.key !== requestKey) {
    state = {
      status: "loading",
      previous: result && "data" in result ? result.data : null,
    };
  } else if ("data" in result) {
    state = { status: "loaded", data: result.data };
  } else {
    state = { status: "error", message: result.error };
  }
  const scrollRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const last = useRef({ page, filtersKey });

  const goTo = useCallback(
    (next: ListQuery, replace: boolean) => {
      navigate({ search: toSearch(next) }, { replace });
    },
    [navigate],
  );

  // Bad values (page=abc, difficulty=7) or a non-canonical URL: fix it without a new history entry.
  useEffect(() => {
    if (location.search !== search) {
      navigate({ search }, { replace: true });
    }
  }, [location.search, search, navigate]);

  // Load the page. A newer request cancels the older one.
  useEffect(() => {
    if (location.search !== search) return; // wait for the URL fix above
    const controller = new AbortController();
    const key = `${search}:${lang}:${attempt}`;

    fetchCaseStudies({
      page: query.page,
      pageSize: PAGE_SIZE,
      filters: {
        q: query.q || null,
        ages: query.ages,
        difficulties: query.difficulties,
        devices: query.devices,
        lang,
      },
      signal: controller.signal,
    })
      .then((data) => setResult({ key, data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setResult({
          key,
          error: err instanceof Error ? err.message : "Unknown error",
        });
      });

    return () => controller.abort();
  }, [location.search, search, query, lang, attempt]);

  // The device catalogue for the Device filter, in the current language.
  // If it fails, that filter is just hidden.
  useEffect(() => {
    const controller = new AbortController();
    fetchDevices(lang, controller.signal)
      .then(setDevices)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) console.error(err);
      });
    return () => controller.abort();
  }, [lang]);

  // After a page change (not the first load, and not a search or filter change),
  // go back to the top and focus the heading.
  useEffect(() => {
    const previous = last.current;
    last.current = { page, filtersKey };
    if (previous.page === page || previous.filtersKey !== filtersKey) return;
    scrollRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [page, filtersKey]);

  const shownData =
    state.status === "loaded"
      ? state.data
      : state.status === "loading"
        ? state.previous
        : null;
  const hrefFor = (n: number) => `/case-studies${toSearch(withChanges(query, { page: n }))}`;

  return (
    <PageShell activeNavId="cases">
      <main className="home-body" ref={scrollRef}>
        <div className="page-container">
          <header className="page-head">
            <h1
              className="title page-head__title"
              ref={headingRef}
              tabIndex={-1}
            >
              {t("cases.heading")}
            </h1>
          </header>

          <CaseStudyToolbar
            query={query}
            devices={devices}
            count={state.status === "loaded" ? state.data.total : null}
            onChange={goTo}
          />

          {state.status === "loading" && (
            <p className="visually-hidden" role="status">
              {t("cases.loading")}
            </p>
          )}

          {/* First load: skeletons. Later loads keep the old cards, faded, so nothing jumps. */}
          {state.status === "loading" && !state.previous && (
            <div className="case-grid" aria-busy="true">
              {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <CaseStudyCardSkeleton key={i} />
              ))}
            </div>
          )}

          {state.status === "error" && (
            <div className="page-state">
              <Callout tone="warn" title={t("cases.errorTitle")}>
                <p>{t("cases.errorBody")}</p>
                <Button
                  variant="ghost"
                  className="page-state__retry"
                  onClick={() => setAttempt((n) => n + 1)}
                >
                  {t("cases.retry")}
                </Button>
              </Callout>
            </div>
          )}

          {state.status === "loaded" &&
            state.data.total === 0 &&
            (hasSearchOrFilters(query) ? (
              <div className="page-state page-state--message">
                <p>{t("cases.noMatches")}</p>
                <Button
                  variant="ghost"
                  className="page-state__retry"
                  onClick={() => goTo(emptyQuery, false)}
                >
                  {t("cases.clearSearchAndFilters")}
                </Button>
              </div>
            ) : (
              <p className="page-state page-state--message">
                {t("cases.empty")}
              </p>
            ))}

          {state.status === "loaded" &&
            state.data.total > 0 &&
            state.data.items.length === 0 && (
              <p className="page-state page-state--message">
                {t("cases.pastEnd")}{" "}
                <Link to={hrefFor(1)}>{t("cases.goToFirst")}</Link>
              </p>
            )}

          {shownData && shownData.items.length > 0 && (
            <ul
              className={`case-grid ${state.status === "loading" ? "is-stale" : ""}`.trim()}
              aria-busy={state.status === "loading"}
            >
              {shownData.items.map((item) => (
                <li key={item.id}>
                  <CaseStudyCard caseStudy={item} />
                </li>
              ))}
            </ul>
          )}

          {shownData && shownData.items.length > 0 && (
            <Pagination
              page={shownData.page}
              totalPages={shownData.totalPages}
              total={shownData.total}
              pageSize={PAGE_SIZE}
              hrefFor={hrefFor}
            />
          )}
        </div>
      </main>
    </PageShell>
  );
}
