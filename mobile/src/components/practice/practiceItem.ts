// What a Practice card shows for each kind of item: its title, its description, its type label and where it leads. The
// links are the shared web helpers (paths.ts); only the mobile choices live here.
import { aiLessonPath, experimentPath, type MessageKey, type PracticeItem } from '../../shared'

export type PracticeItemView = {
  title: string
  description: string
  typeKey: MessageKey
  /**
   * The item's detail page, whose button opens the lab or the activity; null for a case study while case practice is deferred
   * (docs/specs/mobile-app.md, plan Task 16).
   */
  path: string | null
}

export function practiceItemView(item: PracticeItem): PracticeItemView {
  if (item.type === 'case_study') {
    return { title: item.caseStudy.name, description: item.caseStudy.shortDescription, typeKey: 'profile.typeCase', path: null }
  }
  if (item.type === 'experiment') {
    const { name, shortDescription, slug } = item.experiment
    return { title: name, description: shortDescription, typeKey: 'profile.typeLab', path: experimentPath(slug) }
  }
  const { title, summary, slug } = item.aiLesson
  return { title, description: summary, typeKey: 'profile.typeAi', path: aiLessonPath(slug) }
}
