import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useSearchParams } from "react-router";
import { fetchHubCategories, fetchHubDevice } from "../api/deviceHub";
import { type HubCategory, type HubDeviceDetail } from "../api/types";
import { HubStage } from "../components/hub/HubStage";
import { PageShell } from "../components/layout";
import { Icon } from "../components/ui";
import { useI18n, type MessageKey } from "../i18n";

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
  | "other"
  | "categories"
  | "first"
  | "second"
  | "itemError",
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
    categories: "hub.categories",
    first: "hub.role",
    second: "hub.modelledOn",
    itemError: "hub.deviceError",
  },
  lab: {
    heading: "hub.labHeading",
    intro: "hub.labIntro",
    loading: "hub.labLoading",
    error: "hub.labErrorBody",
    empty: "hub.labEmpty",
    one: "hub.labCount_one",
    other: "hub.labCount_other",
    categories: "hub.labCategories",
    first: "hub.labProperty",
    second: "hub.labGoodFor",
    itemError: "hub.labItemError",
  },
};

type Loaded =
  { status: "error" } | { status: "loaded"; categories: HubCategory[] };

export function DeviceHubPage() {
  const { t, lang } = useI18n();
  const [params, setParams] = useSearchParams();
  const [attempt, setAttempt] = useState(0);
  const [lists, setLists] = useState<Record<string, Loaded>>({});
  const [details, setDetails] = useState<
    Record<string, HubDeviceDetail | "failed">
  >({});
  const drawerRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Partial<Record<HubTab, HTMLButtonElement | null>>>({});
  const tab: HubTab = params.get("tab") === "lab" ? "lab" : "iot";
  const text = tabText[tab];
  const listKey = `${tab}:${lang}:${attempt}`;
  const list: Loaded | undefined = lists[listKey];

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
  const devices = categories.flatMap((c) => c.devices);
  const wanted = params.get("device");
  const selected = devices.find((d) => d.slug === wanted) ?? devices[0] ?? null;
  const activeCategory = selected
    ? (categories.find((c) => c.devices.includes(selected)) ?? null)
    : null;
  const selectedSlug = selected?.slug ?? null;
  const detailKey = selectedSlug ? `${lang}:${selectedSlug}` : null;
  const detail = detailKey ? details[detailKey] : undefined;
  const needsDetail = detailKey !== null && detail === undefined;

  useEffect(() => {
    if (!needsDetail || !selectedSlug || !detailKey) return;
    const controller = new AbortController();
    fetchHubDevice(selectedSlug, lang, controller.signal)
      .then((device) =>
        setDetails((prev) => ({ ...prev, [detailKey]: device })),
      )
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setDetails((prev) => ({ ...prev, [detailKey]: "failed" }));
      });
    return () => controller.abort();
  }, [needsDetail, selectedSlug, detailKey, lang]);

  const loaded = list?.status === "loaded";
  const activeCategorySlug = activeCategory?.slug ?? null;
  useEffect(() => {
    const drawer = drawerRef.current;
    const active = drawer?.querySelector<HTMLElement>(".hub__item.is-active");
    if (!drawer || !active || drawer.scrollHeight <= drawer.clientHeight)
      return;
    drawer.scrollTop = active.offsetTop - 80;
  }, [loaded, tab, activeCategorySlug]);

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

  const select = (slug: string) => updateParams({ device: slug });

  const selectCategory = (slug: string) => {
    const first = categories.find((c) => c.slug === slug)?.devices[0];
    if (first) select(first.slug);
  };

  const selectTab = (next: HubTab) => {
    if (next !== tab)
      updateParams({ tab: next === "iot" ? null : next, device: null });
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

  const countKey =
    new Intl.PluralRules(lang).select(devices.length) === "one"
      ? text.one
      : text.other;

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
                  {t(countKey, { count: devices.length })}
                </span>
              )}
            </p>
          </header>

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
            {list?.status === "loaded" && devices.length === 0 && (
              <p className="hub-status">{t(text.empty)}</p>
            )}

            {selected && (
              <div className="hub">
                <div className="hub__side">
                  <div className="hub__picker">
                    <label className="hub__picker-label" htmlFor="hub-category">
                      {t("hub.category")}
                    </label>
                    <div className="hub__select">
                      <select
                        id="hub-category"
                        className="control hub__select-input"
                        value={activeCategory?.slug ?? ""}
                        onChange={(e) => selectCategory(e.target.value)}
                      >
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

                  <nav
                    ref={drawerRef}
                    className="hub__drawer"
                    aria-label={activeCategory?.name ?? t(text.categories)}
                  >
                    <ul className="hub__list">
                      {(activeCategory?.devices ?? []).map((device) => {
                        const active = device.slug === selected.slug;
                        return (
                          <li key={device.slug}>
                            <button
                              type="button"
                              className={`hub__item ${active ? "is-active" : ""}`.trim()}
                              aria-current={active ? "true" : undefined}
                              onClick={() => select(device.slug)}
                            >
                              <span className="hub__item-name">
                                {device.name}
                              </span>
                              <span className="hub__item-role">
                                {device.role}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </div>

                <div className="hub__main">
                  <HubStage
                    device={detail && detail !== "failed" ? detail : null}
                    name={selected.name}
                    failed={detail === "failed"}
                    errorText={t(text.itemError)}
                  />
                  <article className="device-spec">
                    <div className="device-spec__title">
                      <span className="eyebrow">{activeCategory?.name}</span>
                      <h2 className="device-spec__name">{selected.name}</h2>
                    </div>
                    <dl className="device-spec__list">
                      <dt>{t(text.first)}</dt>
                      <dd>{selected.role}</dd>
                      <dt>{t(text.second)}</dt>
                      <dd>{selected.modelledOn}</dd>
                    </dl>
                  </article>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </PageShell>
  );
}
