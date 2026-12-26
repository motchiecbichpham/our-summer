// What a Practice card shows for each kind of item: its title, its description, its type label and where it leads. The
// links are the shared web helpers (practiceDisplay.ts); only the mobile choices live here.
import { practiceItemLinks, type MessageKey, type PracticeItem } from '../../shared'

export type PracticeItemView = {
  title: string
  description: string
  typeKey: MessageKey
  /**
   * Continue, or "Start again?" for a finished item; null for a case study while case practice is deferred
   * (docs/specs/mobile-app.md, plan Task 16).
   */
  path: string | null
}

export function practiceItemView(item: PracticeItem): PracticeItemView {
  if (item.type === 'case_study') {
    return { title: item.caseStudy.name, description: item.caseStudy.shortDescription, typeKey: 'profile.typeCase', path: null }
  }
  const links = practiceItemLinks(item)
  const path = item.status === 'finished' ? links.again : links.practice
  if (item.type === 'experiment') {
    return { title: item.experiment.name, description: item.experiment.shortDescription, typeKey: 'profile.typeLab', path }
  }
  return { title: item.aiLesson.title, description: item.aiLesson.summary, typeKey: 'profile.typeAi', path }
}
