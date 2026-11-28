import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { fetchHubCategories } from "../api/deviceHub";
import { listHubDrafts } from "../api/hubDrafts";
import {
  type HubCategory,
  type HubDevice,
  type HubDraftSummary,
} from "../api/types";
import { useIsAdmin } from "../components/admin/AdminContentControls";
import { HubDraftDialog } from "../components/hub/HubDraftDialog";
import { HubDraftsList } from "../components/hub/HubDraftsList";
import { draftPath } from "../components/hub/hubDraft";
import { PageShell } from "../components/layout";
import { LIST_PAGE_SIZE } from "../components/lists/usePagedList";
import { Icon, Pagination } from "../components/ui";
import { useI18n, type MessageKey } from "../i18n";
import { parsePageParam } from "../lib/pagination";
import { type FromListState } from "./CaseStudyPage";

const hubTabs = ["iot", "lab"] as const;
type HubTab = (typeof hubTabs)[number];
const tabLabels = { iot: "hub.tabIot", lab: "hub.tabLab" } as const;

type TabText = Record<
  | "heading"
  | "intro"
  | "loading"
  | "error"
  | "empty"
  | "one"
  | "other",
  MessageKey
>;
const tabText: Record<HubTab, TabText> = {
  iot: {
    heading: "hub.heading",
    intro: "hub.intro",
    loading: "hub.loading",
    error: "hub.errorBody",
    empty: "hub.empty",
    one: "hub.count_one",
    other: "hub.count_other",
  },
  lab: {
    heading: "hub.labHeading",
    intro: "hub.labIntro",
    loading: "hub.labLoading",
    error: "hub.labErrorBody",
    empty: "hub.labEmpty",
    one: "hub.labCount_one",
    other: "hub.labCount_other",
  },
};

type Loaded =
  | { status: "error" }
  | { status: "loaded"; categories: HubCategory[] };

export function DeviceHubPage() {
  const { t, lang } = useI18n();
  const [params, setParams] = useSearchParams();
  const [attempt, setAttempt] = useState(0);
  const [lists, setLists] = useState<Record<string, Loaded>>({});
  const tabRefs = useRef<Partial<Record<HubTab, HTMLButtonElement | null>>>({});
  const tab: HubTab = params.get("tab") === "lab" ? "lab" : "iot";
  const text = tabText[tab];
  const listKey = `${tab}:${lang}:${attempt}`;
  const list: Loaded | undefined = lists[listKey];
  const isAdmin = useIsAdmin();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [drafts, setDrafts] = useState<HubDraftSummary[]>([]);

  // Admins see their open Device Hub drafts above the tabs.
  useEffect(() => {
    if (!isAdmin) return;
    const controller = new AbortController();
    listHubDrafts(controller.signal)
      .then(setDrafts)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) console.error(err);
      });
    return () => controller.abort();
  }, [isAdmin]);

  useEffect(() => {
    const controller = new AbortController();
    fetchHubCategories(lang, tab, controller.signal)
      .then((categories) =>
        setLists((prev) => ({
          ...prev,
          [listKey]: { status: "loaded", categories },
        })),
      )
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setLists((prev) => ({ ...prev, [listKey]: { status: "error" } }));
      });
    return () => controller.abort();
  }, [lang, tab, listKey]);

  const categories = list?.status === "loaded" ? list.categories : [];
  const categoryParam = params.get("category");
  const activeCategory =
    categories.find((c) => c.slug === categoryParam) ?? null;
  const filtered: HubDevice[] = activeCategory
    ? activeCategory.devices
    : categories.flatMap((c) => c.devices);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / LIST_PAGE_SIZE));
  const rawPage = parsePageParam(params.get("page"));
  const page =
    rawPage === null ? 1 : Math.min(Math.max(1, rawPage), totalPages);
  const pageDevices = filtered.slice(
    (page - 1) * LIST_PAGE_SIZE,
    page * LIST_PAGE_SIZE,
  );

  const updateParams = (changes: Record<string, string | null>) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(changes)) {
          if (value === null) next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true },
    );
  };

  // Drop a stale page or category from the URL once the list is loaded.
  useEffect(() => {
    if (list?.status !== "loaded") return;
    const pageInUrl = params.get("page");
    const fixes: Record<string, string | null> = {};
    if (categoryParam && !activeCategory) fixes.category = null;
    if (pageInUrl !== null) {
      if (page <= 1) fixes.page = null;
      else if (pageInUrl !== String(page)) fixes.page = String(page);
    }
    // Drop leftover device selection from the old detail layout.
    if (params.get("device") !== null) fixes.device = null;
    if (Object.keys(fixes).length === 0) return;
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(fixes)) {
          if (value === null) next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true },
    );
  }, [
    list?.status,
    categoryParam,
    activeCategory,
    page,
    params,
    setParams,
  ]);

  const selectCategory = (slug: string) => {
    updateParams({
      category: slug === "" ? null : slug,
      page: null,
    });
  };

  const selectTab = (next: HubTab) => {
    if (next === tab) return;
    updateParams({
      tab: next === "iot" ? null : next,
      category: null,
      page: null,
    });
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = hubTabs.indexOf(tab);
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % hubTabs.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + hubTabs.length) % hubTabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = hubTabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    const nextTab = hubTabs[next];
    selectTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  const hrefFor = (nextPage: number) => {
    const next = new URLSearchParams(params);
    if (nextPage <= 1) next.delete("page");
    else next.set("page", String(nextPage));
    const query = next.toString();
    return query ? `/device-hub?${query}` : "/device-hub";
  };

  const countKey =
    new Intl.PluralRules(lang).select(total) === "one" ? text.one : text.other;

  return (
    <PageShell activeNavId="hub">
      <main className="home-body">
        <div className="page-container">
          <header className="page-head hub-head">
            <h1 className="title page-head__title">{t(text.heading)}</h1>
            <p className="hub-head__intro">
              {t(text.intro)}
              {list?.status === "loaded" && (
                <span className="hub-head__count">
                  {t(countKey, { count: total })}
                </span>
              )}
            </p>
          </header>

          {isAdmin && <HubDraftsList items={drafts} />}

          <div className="hub-bar">
            <div className="hub-bar__start">
              <div className="hub-tabs" role="tablist" aria-label={t("hub.tabs")}>
                {hubTabs.map((key) => {
                  const isActive = key === tab;
                  return (
                    <button
                      key={key}
                      ref={(el) => {
                        tabRefs.current[key] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`hub-tab-${key}`}
                      aria-selected={isActive}
                      aria-controls="hub-panel"
                      tabIndex={isActive ? 0 : -1}
                      className={`hub-tabs__tab ${isActive ? "is-active" : ""}`.trim()}
                      onClick={() => selectTab(key)}
                      onKeyDown={onTabKeyDown}
                    >
                      {t(tabLabels[key])}
                    </button>
                  );
                })}
              </div>
              {isAdmin && (
                <button
                  type="button"
                  className="btn btn--pop btn--small admin-new"
                  onClick={() => setCreating(true)}
                  aria-haspopup="dialog"
                  title={t("hubDraft.createLabel")}
                >
                  <Icon name="plus" size={14} />
                  {t("hubDraft.create")}
                </button>
              )}
            </div>

            {list?.status === "loaded" && categories.length > 0 && (
              <div className="hub__picker">
                <div className="hub__select">
                  <select
                    id="hub-category"
                    className="control hub__select-input"
                    aria-label={t("hub.category")}
                    value={activeCategory?.slug ?? ""}
                    onChange={(e) => selectCategory(e.target.value)}
                  >
                    <option value="">
                      {t("hub.allCategories")} (
                      {categories.flatMap((c) => c.devices).length})
                    </option>
                    {categories.map((category) => (
                      <option key={category.slug} value={category.slug}>
                        {category.name} ({category.devices.length})
                      </option>
                    ))}
                  </select>
                  <span className="hub__select-chev" aria-hidden="true">
                    <Icon name="chevronDown" size={14} stroke={2.2} />
                  </span>
                </div>
              </div>
            )}
          </div>

          <div
            id="hub-panel"
            role="tabpanel"
            aria-labelledby={`hub-tab-${tab}`}
          >
            {tab === "lab" && (
              <p className="hub-safety" role="note">
                <span className="hub-safety__icon" aria-hidden="true">
                  !
                </span>
                {t("hub.labSafety")}
              </p>
            )}
            {!list && (
              <p className="hub-status" role="status">
                {t(text.loading)}
              </p>
            )}
            {list?.status === "error" && (
              <div className="hub-status" role="alert">
                <p>{t(text.error)}</p>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => setAttempt((n) => n + 1)}
                >
                  {t("hub.retry")}
                </button>
              </div>
            )}
            {list?.status === "loaded" && total === 0 && (
              <p className="hub-status">{t(text.empty)}</p>
            )}

            {list?.status === "loaded" && total > 0 && (
              <>
                <ul className="hub-grid" aria-label={t("hub.itemList")}>
                  {pageDevices.map((device) => (
                    <li key={device.slug}>
                      <article className="hub-card">
                        <div className="hub-card__img">
                          <img
                            src={device.imageUrl}
                            alt=""
                            loading="lazy"
                          />
                        </div>
                        <h2 className="hub-card__name">
                          <Link
                            className="hub-card__link"
                            to={`/device-hub/${device.slug}`}
                            state={
                              {
                                listSearch: params.toString()
                                  ? `?${params.toString()}`
                                  : "",
                              } satisfies FromListState
                            }
                          >
                            {device.name}
                          </Link>
                        </h2>
                        <p className="hub-card__role">{device.role}</p>
                      </article>
                    </li>
                  ))}
                </ul>

                <Pagination
                  page={page}
                  totalPages={totalPages}
                  total={total}
                  pageSize={LIST_PAGE_SIZE}
                  hrefFor={hrefFor}
                />
              </>
            )}
          </div>
        </div>
      </main>
      {creating && (
        <HubDraftDialog
          shelf={tab}
          onClose={() => setCreating(false)}
          onCreated={(id) => navigate(draftPath(id))}
        />
      )}
    </PageShell>
  );
}
