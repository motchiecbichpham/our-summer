import { useEffect, useState } from "react";
import { fetchExperiments, fetchMaterials } from "../api/experiments";
import { type ExperimentSummary, type MaterialOption } from "../api/types";
import { useAdminListControls } from "../components/admin/AdminContentControls";
import { CaseStudyCardSkeleton } from "../components/caseStudies";
import { ExperimentCard, LAB_PATH, LabToolbar } from "../components/lab";
import { SceneBanner } from "../components/brand";
import { PageShell } from "../components/layout";
import {
  ListResults,
  type ListResultsTexts,
} from "../components/lists/ListResults";
import {
  usePagedList,
  type FetchListPage,
} from "../components/lists/usePagedList";
import { useI18n } from "../i18n";
import { experimentQueryCodec } from "../components/lab/experimentQuery";

const texts: ListResultsTexts = {
  loading: "lab.loading",
  errorBody: "lab.errorBody",
  empty: "lab.empty",
  noMatches: "lab.noMatches",
};

const fetchPage: FetchListPage<ExperimentSummary> = (
  query,
  lang,
  pageSize,
  signal,
) =>
  fetchExperiments({
    page: query.page,
    pageSize,
    filters: {
      q: query.q || null,
      ages: query.ages,
      difficulties: query.difficulties,
      materials: query.slugs,
      lang,
    },
    signal,
  });

export function LabPage() {
  const { t, lang } = useI18n();
  const { scrollRef, headingRef, ...list } = usePagedList(
    LAB_PATH,
    experimentQueryCodec,
    fetchPage,
  );
  const [materials, setMaterials] = useState<MaterialOption[] | null>(null);
  const admin = useAdminListControls("experiments", list.retry);

  useEffect(() => {
    const controller = new AbortController();
    fetchMaterials(lang, controller.signal)
      .then(setMaterials)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) console.error(err);
      });
    return () => controller.abort();
  }, [lang]);

  const count = list.state.status === "loaded" ? list.state.data.total : null;
  const plural = count === null ? null : new Intl.PluralRules(lang).select(count);

  return (
    <PageShell
      activeNavId="lab"
      title={
        <p className="topbar__count" aria-live="polite">
          {count !== null && t(plural === "one" ? "lab.count_one" : "lab.count_other", { count })}
        </p>
      }
      headerExtra={admin?.newButton}
    >
      <main className="home-body" ref={scrollRef}>
        <div className="page-container">
          <SceneBanner
            scene="lab"
            title={
              <h1 className="title page-head__title" ref={headingRef} tabIndex={-1}>
                {t("nav.lab")}
              </h1>
            }
            lead={t("lab.heading")}
          />

          <LabToolbar
            query={list.query}
            materials={materials}
            onChange={list.goTo}
          />

          <ListResults
            query={list.query}
            state={list.state}
            texts={texts}
            skeleton={<CaseStudyCardSkeleton />}
            renderItem={(item) => (
              <ExperimentCard
                experiment={item}
                actions={admin?.actionsFor(item)}
              />
            )}
            itemKey={(item) => item.id}
            hrefFor={list.hrefFor}
            goTo={list.goTo}
            retry={list.retry}
            columns={4}
          />
        </div>
      </main>
    </PageShell>
  );
}
