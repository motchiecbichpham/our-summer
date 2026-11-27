import { useEffect, useId, useMemo, useState } from "react";
import { fetchHubCategories } from "../../api/deviceHub";
import {
  type HubCategory,
  type HubDevice,
  type HubShelf,
} from "../../api/types";
import { useI18n } from "../../i18n";
import { Button, Icon } from "../ui";

export type HubItems = {
  /** Null while loading. */
  categories: HubCategory[] | null;
  error: boolean;
  bySlug: ReadonlyMap<string, HubDevice>;
};

/** The objects on one Device Hub shelf (IoT for case devices, lab for experiment materials). */
export function useHubItems(shelf: HubShelf): HubItems {
  const { lang } = useI18n();
  const [state, setState] = useState<{
    key: string;
    categories: HubCategory[] | null;
    error: boolean;
  }>({
    key: "",
    categories: null,
    error: false,
  });
  const key = `${shelf}:${lang}`;

  useEffect(() => {
    const controller = new AbortController();
    fetchHubCategories(lang, shelf, controller.signal)
      .then((categories) => setState({ key, categories, error: false }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        console.error(err);
        setState({ key, categories: null, error: true });
      });
    return () => controller.abort();
  }, [key, lang, shelf]);

  const current =
    state.key === key ? state : { categories: null, error: false };
  const bySlug = useMemo(
    () =>
      new Map(
        (current.categories ?? []).flatMap((c) =>
          c.devices.map((d) => [d.slug, d] as const),
        ),
      ),
    [current.categories],
  );
  return { categories: current.categories, error: current.error, bySlug };
}

type HubPickerProps = {
  items: HubItems;
  /** Slugs already in the list: shown as added. */
  added: ReadonlySet<string>;
  onAdd: (slug: string) => void;
  onClose: () => void;
};

/** Pick objects from a Device Hub shelf: search, filter by category, click to add. */
export function HubPicker({ items, added, onAdd, onClose }: HubPickerProps) {
  const { t } = useI18n();
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const shown = (items.categories ?? [])
    .filter((c) => category === null || c.slug === category)
    .map((c) => ({
      ...c,
      devices: c.devices.filter(
        (d) => !q || d.name.toLowerCase().includes(q) || d.slug.includes(q),
      ),
    }))
    .filter((c) => c.devices.length > 0);

  return (
    <div className="hub-picker">
      <div className="hub-picker__head">
        <label className="visually-hidden" htmlFor={searchId}>
          {t("admin.picker.search")}
        </label>
        <div className="hub-picker__search">
          <Icon name="search" size={15} />
          <input
            id={searchId}
            type="search"
            value={query}
            placeholder={t("admin.picker.search")}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
        <Button className="btn--small" onClick={onClose}>
          {t("admin.picker.done")}
        </Button>
      </div>

      {items.categories && (
        <div
          className="hub-picker__cats"
          role="group"
          aria-label={t("admin.picker.categories")}
        >
          <button
            type="button"
            className="hub-picker__cat"
            aria-pressed={category === null}
            onClick={() => setCategory(null)}
          >
            {t("admin.picker.all")}
          </button>
          {items.categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              className="hub-picker__cat"
              aria-pressed={category === c.slug}
              onClick={() => setCategory(c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      <div className="hub-picker__list">
        {items.error ? (
          <p className="hub-picker__empty">{t("admin.picker.error")}</p>
        ) : items.categories === null ? (
          <p className="hub-picker__empty" role="status">
            {t("admin.loading")}
          </p>
        ) : shown.length === 0 ? (
          <p className="hub-picker__empty">{t("admin.picker.none")}</p>
        ) : (
          shown.map((c) => (
            <section key={c.slug} className="hub-picker__group">
              <h4 className="eyebrow">{c.name}</h4>
              <ul className="hub-picker__grid">
                {c.devices.map((d) => {
                  const isAdded = added.has(d.slug);
                  return (
                    <li key={d.slug}>
                      <button
                        type="button"
                        className={`hub-picker__item ${isAdded ? "is-added" : ""}`.trim()}
                        onClick={() => onAdd(d.slug)}
                        disabled={isAdded}
                        aria-label={
                          isAdded
                            ? t("admin.picker.added", { name: d.name })
                            : t("admin.picker.add", { name: d.name })
                        }
                      >
                        <img src={d.imageUrl} alt="" loading="lazy" />
                        <span className="hub-picker__name">{d.name}</span>
                        {isAdded && (
                          <span className="hub-picker__tick">
                            {t("admin.picker.addedShort")}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
