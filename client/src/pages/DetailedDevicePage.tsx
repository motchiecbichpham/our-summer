import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { NotFoundError } from "../api/caseStudies";
import { fetchHubDevice } from "../api/deviceHub";
import { type HubDeviceDetail, type HubShelf } from "../api/types";
import { HubStage } from "../components/hub/HubStage";
import { PageShell } from "../components/layout";
import { Button, Callout } from "../components/ui";
import { useI18n, type MessageKey } from "../i18n";
import { type FromListState } from "./CaseStudyPage";

const HUB_PATH = "/device-hub";

type LoadResult =
  | { key: string; data: HubDeviceDetail }
  | { key: string; notFound: true }
  | { key: string; error: true };

const shelfText: Record<
  HubShelf,
  { first: MessageKey; second: MessageKey; itemError: MessageKey }
> = {
  iot: {
    first: "hub.role",
    second: "hub.modelledOn",
    itemError: "hub.deviceError",
  },
  lab: {
    first: "hub.labProperty",
    second: "hub.labGoodFor",
    itemError: "hub.labItemError",
  },
  // Toys are achievement badges: their role and modelled-on read like a device's.
  toy: {
    first: "hub.role",
    second: "hub.modelledOn",
    itemError: "hub.deviceError",
  },
};

export function DetailedDevicePage() {
  const { slug = "" } = useParams();
  const { t, lang } = useI18n();
  const location = useLocation();
  const listSearch = (location.state as FromListState | null)?.listSearch ?? "";

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);
  const requestKey = `${slug}:${lang}:${attempt}`;
  const current = result?.key === requestKey ? result : null;
  const device = current && "data" in current ? current.data : null;

  useEffect(() => {
    const controller = new AbortController();
    const key = `${slug}:${lang}:${attempt}`;
    fetchHubDevice(slug, lang, controller.signal)
      .then((data) => setResult({ key, data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof NotFoundError) {
          setResult({ key, notFound: true });
          return;
        }
        console.error(err);
        setResult({ key, error: true });
      });
    return () => controller.abort();
  }, [slug, lang, attempt]);

  useEffect(() => {
    if (!device) return;
    const previous = document.title;
    document.title = `${device.name} · Our Summer`;
    return () => {
      document.title = previous;
    };
  }, [device]);

  const labels = device ? shelfText[device.category.shelf] : shelfText.iot;
  const backTo = `${HUB_PATH}${listSearch}`;

  return (
    <PageShell activeNavId="hub">
      <main className="home-body">
        <div className="page-container">
          <Link className="case-detail__back" to={backTo}>
            <span aria-hidden="true">← </span>
            {t("hub.backToList")}
          </Link>

          {!current && (
            <p className="hub-status" role="status">
              {t("hub.detailLoading")}
            </p>
          )}

          {current && "notFound" in current && (
            <p className="page-state page-state--message">
              {t("hub.notFound")}{" "}
              <Link to={HUB_PATH}>{t("hub.backToList")}</Link>
            </p>
          )}

          {current && "error" in current && (
            <div className="page-state">
              <Callout tone="warn" title={t("cases.errorTitle")}>
                <p>{t("hub.deviceError")}</p>
                <Button
                  variant="ghost"
                  className="page-state__retry"
                  onClick={() => setAttempt((n) => n + 1)}
                >
                  {t("hub.retry")}
                </Button>
              </Callout>
            </div>
          )}

          {device && (
            <div className="hub-detail">
              <HubStage
                device={device}
                name={device.name}
                failed={false}
                errorText={t(labels.itemError)}
              />
              <article className="device-spec">
                <div className="device-spec__title">
                  <span className="eyebrow">{device.category.name}</span>
                  <h1 className="device-spec__name">{device.name}</h1>
                </div>
                <dl className="device-spec__list">
                  <dt>{t(labels.first)}</dt>
                  <dd>{device.role}</dd>
                  <dt>{t(labels.second)}</dt>
                  <dd>{device.modelledOn}</dd>
                </dl>
              </article>
            </div>
          )}
        </div>
      </main>
    </PageShell>
  );
}
