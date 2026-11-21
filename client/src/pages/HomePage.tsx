import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { fetchCaseStudies } from "../api/caseStudies";
import { type CaseStudySummary, type Paginated } from "../api/types";
import {
  CaseStudyCard,
  CaseStudyCardSkeleton,
  DeviceLegend,
} from "../components/cases";
import { PageShell } from "../components/layout";
import { Button, Callout, Pagination } from "../components/ui";
import { parsePageParam } from "../lib/pagination";

const PAGE_SIZE = 12;
const SKELETON_COUNT = 6;

/** Result of the most recent finished request, tagged with the page/attempt it was for. */
type LoadResult =
  | { key: string; data: Paginated<CaseStudySummary> }
  | { key: string; error: string };

type LoadState =
  | { status: "loading"; previous: Paginated<CaseStudySummary> | null }
  | { status: "loaded"; data: Paginated<CaseStudySummary> }
  | { status: "error"; message: string };

const hrefFor = (page: number) => (page === 1 ? "/" : `/?page=${page}`);

/** Home page: the case study list. */
export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = searchParams.get("page");
  const parsedPage = parsePageParam(rawPage);
  const page = parsedPage ?? 1;

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);
  const requestKey = `${page}:${attempt}`;

  // Loading whenever the last finished request was for a different page or attempt.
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
  const lastPage = useRef(page);

  // Invalid page (0, -1, abc) or an explicit ?page=1: show page 1 at plain "/" without a new history entry.
  useEffect(() => {
    if (parsedPage === null || rawPage === "1") {
      setSearchParams({}, { replace: true });
    }
  }, [parsedPage, rawPage, setSearchParams]);

  // Load the page. A newer request cancels the older one.
  useEffect(() => {
    const controller = new AbortController();
    const key = `${page}:${attempt}`;

    fetchCaseStudies({ page, pageSize: PAGE_SIZE, signal: controller.signal })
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
  }, [page, attempt]);

  // After a page change (not the first load), go back to the top and focus the heading.
  useEffect(() => {
    if (lastPage.current === page) return;
    lastPage.current = page;
    scrollRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [page]);

  const paginationData =
    state.status === "loaded"
      ? state.data
      : state.status === "loading"
        ? state.previous
        : null;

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
              Real problems from around the world. Pick one and build the fix
            </h1>
            
            <DeviceLegend />
          </header>

          {state.status === "loading" && (
            <>
              <p className="visually-hidden" role="status">
                Loading case studies
              </p>
              <div className="case-grid" aria-busy="true">
                {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                  <CaseStudyCardSkeleton key={i} />
                ))}
              </div>
            </>
          )}

          {state.status === "error" && (
            <div className="page-state">
              <Callout tone="warn" title="Something went wrong">
                <p>We couldn't load the case studies.</p>
                <Button
                  variant="ghost"
                  className="page-state__retry"
                  onClick={() => setAttempt((n) => n + 1)}
                >
                  Try again
                </Button>
              </Callout>
            </div>
          )}

          {state.status === "loaded" && state.data.total === 0 && (
            <p className="page-state page-state--message">
              No case studies yet. Check back soon.
            </p>
          )}

          {state.status === "loaded" &&
            state.data.total > 0 &&
            state.data.items.length === 0 && (
              <p className="page-state page-state--message">
                This page doesn't exist. <Link to="/">Go to page 1</Link>
              </p>
            )}

          {state.status === "loaded" && state.data.items.length > 0 && (
            <ul className="case-grid">
              {state.data.items.map((item) => (
                <li key={item.id}>
                  <CaseStudyCard caseStudy={item} />
                </li>
              ))}
            </ul>
          )}

          {paginationData && paginationData.items.length > 0 && (
            <Pagination
              page={page}
              totalPages={paginationData.totalPages}
              total={paginationData.total}
              pageSize={PAGE_SIZE}
              hrefFor={hrefFor}
            />
          )}
        </div>
      </main>
    </PageShell>
  );
}
