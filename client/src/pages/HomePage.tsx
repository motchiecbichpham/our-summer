import { useEffect, useState } from "react";
import { fetchCaseStudies, fetchDevices } from "../api/caseStudies";
import { type CaseStudySummary, type DeviceOption } from "../api/types";
import {
  CaseStudyCard,
  CaseStudyCardSkeleton,
  CaseStudyToolbar,
} from "../components/caseStudies";
import { useAdminListControls } from "../components/admin/AdminContentControls";
import { PageShell } from "../components/layout";
import { AccountDeletedNotice } from "../components/profile/AccountDeletedNotice";
import { ListResults, type ListResultsTexts } from "../components/lists/ListResults";
import { usePagedList, type FetchListPage } from "../components/lists/usePagedList";
import { useI18n } from "../i18n";
import { caseStudyQueryCodec } from "../components/caseStudies/caseStudyQuery";

const texts: ListResultsTexts = {
  loading: "cases.loading",
  errorBody: "cases.errorBody",
  empty: "cases.empty",
  noMatches: "cases.noMatches",
};

const fetchPage: FetchListPage<CaseStudySummary> = (query, lang, pageSize, signal) =>
  fetchCaseStudies({
    page: query.page,
    pageSize,
    filters: {
      q: query.q || null,
      ages: query.ages,
      difficulties: query.difficulties,
      devices: query.slugs,
      lang,
    },
    signal,
  });

export function HomePage() {
  const { t, lang } = useI18n();
  const { scrollRef, headingRef, ...list } = usePagedList("/case-studies", caseStudyQueryCodec, fetchPage);
  const [devices, setDevices] = useState<DeviceOption[] | null>(null);
  const admin = useAdminListControls("case-studies", list.retry);

  useEffect(() => {
    const controller = new AbortController();
    fetchDevices(lang, controller.signal)
      .then(setDevices)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) console.error(err);
      });
    return () => controller.abort();
  }, [lang]);

  return (
    <PageShell activeNavId="cases">
      <main className="home-body" ref={scrollRef}>
        <AccountDeletedNotice />
        <div className="page-container">
          <header className={`page-head ${admin ? "page-head--admin" : ""}`.trim()}>
            <h1
              className="title page-head__title"
              ref={headingRef}
              tabIndex={-1}
            >
              {t("cases.heading")}
            </h1>
            {admin?.newButton}
          </header>

          <CaseStudyToolbar
            query={list.query}
            devices={devices}
            count={list.state.status === "loaded" ? list.state.data.total : null}
            onChange={list.goTo}
          />

          <ListResults
            query={list.query}
            state={list.state}
            texts={texts}
            skeleton={<CaseStudyCardSkeleton />}
            renderItem={(item) => <CaseStudyCard caseStudy={item} actions={admin?.actionsFor(item)} />}
            itemKey={(item) => item.id}
            hrefFor={list.hrefFor}
            goTo={list.goTo}
            retry={list.retry}
          />
        </div>
      </main>
    </PageShell>
  );
}
