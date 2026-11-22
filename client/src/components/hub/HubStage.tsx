import { useEffect, useRef, useState } from "react";
import { type HubDeviceDetail } from "../../api/types";
import { useI18n, type MessageKey } from "../../i18n";
import type { HubViewer } from "../../three";
import { SIDES, type Angle, type Side } from "../../three/kitSlugs";

type HubStageProps = {
  device: HubDeviceDetail | null;
  name: string | null;
  failed: boolean;
  errorText: string;
};

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function HubStage({ device, name, failed, errorText }: HubStageProps) {
  const { t } = useI18n();
  const viewRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HubViewer | null>(null);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [angle, setAngle] = useState<Angle>("frontRight");
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    let cancelled = false;
    void (async () => {
      try {
        const { createHubViewer } = await import("../../three");
        if (cancelled) return;
        hubRef.current = createHubViewer(view, {
          reducedMotion: prefersReducedMotion(),
          wheelZoom: false,
          onAngle: setAngle,
        });
        setReady(true);
      } catch (err) {
        console.error(err);
        if (!cancelled) setUnavailable(true);
      }
    })();
    return () => {
      cancelled = true;
      hubRef.current?.viewer.dispose();
      hubRef.current = null;
      setReady(false);
    };
  }, []);

  useEffect(() => {
    if (ready && device) hubRef.current?.show(device.slug, device.model);
  }, [ready, device]);

  const toggleSpin = () => {
    const next = !spinning;
    setSpinning(next);
    hubRef.current?.viewer.setSpin(next);
  };
  const jump = (side: Side) => {
    setSpinning(false);
    hubRef.current?.viewer.jumpTo(side);
  };

  const message = unavailable
    ? t("stage.unavailable")
    : failed
      ? errorText
      : !ready || !device
        ? t("stage.loading")
        : null;

  return (
    <div
      className="device-view hub-stage"
      ref={viewRef}
      role="group"
      aria-label={t("stage.label")}
    >
      {message && <p className="device-view__message">{message}</p>}
      {ready && device && !failed && (
        <>
          <p className="device-view__label" aria-live="polite">
            <small>{name ?? device.name}</small>
            <b>{t(`stage.angle.${angle}` as MessageKey)}</b>
          </p>
          <div className="device-view__tools">
            <button
              type="button"
              className="tool-btn"
              aria-pressed={spinning}
              onClick={toggleSpin}
            >
              {spinning ? `⏸ ${t("stage.pause")}` : `▶ ${t("stage.spin")}`}
            </button>
            <button
              type="button"
              className="tool-btn"
              onClick={() => hubRef.current?.viewer.resetCamera()}
            >
              ⌖ {t("stage.reset")}
            </button>
          </div>
          <div className="device-view__sides">
            {SIDES.map((side) => (
              <button
                key={side}
                type="button"
                className="tool-btn tool-btn--small"
                onClick={() => jump(side)}
              >
                {t(`stage.angle.${side}` as MessageKey)}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
