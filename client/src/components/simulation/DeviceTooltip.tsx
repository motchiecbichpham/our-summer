import { type SessionDevice } from '../../api/types'
import { useI18n } from '../../i18n'

export type TooltipContent =
  | { type: 'device'; device: SessionDevice; lines: { text: string; wrong: boolean }[] }
  | { type: 'anchor'; label: string; line: { text: string; wrong: boolean } | null }

type DeviceTooltipProps = {
  content: TooltipContent | null
  /** Position inside the board area, in pixels; null shows it as a card above the tray (touch) */
  at: { x: number; y: number } | null
}

/** The tooltip for a device (tray and board) or an anchor. Linked to its trigger with aria-describedby. */
export function DeviceTooltip({ content, at }: DeviceTooltipProps) {
  const { t } = useI18n()
  if (!content) return <div id="device-tooltip" role="tooltip" hidden />
  const style = at ? { left: at.x, top: at.y } : undefined
  return (
    <div id="device-tooltip" role="tooltip" className={`device-tooltip ${at ? '' : 'device-tooltip--card'}`.trim()} style={style}>
      {content.type === 'device' ? (
        <>
          <p className="device-tooltip__head">
            <span className="device-tooltip__name">{content.device.name}</span>
            <span className="pill pill--label">{t(`deviceKind.${content.device.kind}`)}</span>
          </p>
          <p>{content.device.shortDescription}</p>
          {content.device.purpose && (
            <div className="device-tooltip__case">
              <p className="eyebrow">{t('tooltip.inCase')}</p>
              <p>{content.device.purpose}</p>
            </div>
          )}
          <ul className="device-tooltip__state">
            {content.lines.map((line, i) => (
              <li key={i} className={line.wrong ? 'is-wrong' : ''}>
                <span aria-hidden="true">{line.wrong ? '✕' : '●'}</span> {line.text}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>
          <strong>{content.label}</strong>
          {content.line && <span className={content.line.wrong ? 'is-wrong' : ''}> · {content.line.text}</span>}
        </p>
      )}
    </div>
  )
}
