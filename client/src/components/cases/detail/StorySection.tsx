import { type ReactNode } from 'react'
import { paragraphs } from '../../../lib/caseStudyDetail'

type StorySectionProps = {
  title: string
  /** Plain text with blank lines between paragraphs */
  text?: string
  children?: ReactNode
}

/** One titled part of the story. */
export function StorySection({ title, text, children }: StorySectionProps) {
  return (
    <section className="case-section">
      <h2 className="eyebrow case-section__title">{title}</h2>
      {text && (
        <div className="case-section__text">
          {paragraphs(text).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}
      {children}
    </section>
  )
}

/** Paragraphs only, e.g. inside a callout. */
export function StoryText({ text }: { text: string }) {
  return (
    <>
      {paragraphs(text).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </>
  )
}
