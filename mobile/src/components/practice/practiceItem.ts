// What a Practice card shows for each kind of item: its title, its type label and where it leads. The links and the
// time lines are the shared web helpers (practiceDisplay.ts); only the mobile choices live here.
import { aiLessonPath, experimentPath, practiceItemLinks, type MessageKey, type PracticeItem } from '../../shared'

export type PracticeItemView = {
  title: string
  typeKey: MessageKey
  /** The item's page; null for a case study, which has no screen in the app yet (docs/specs/mobile-app.md). */
  detailPath: string | null
  /** Continue or try again; null for a case study while case practice is deferred (plan Task 16). */
  actionPath: string | null
  actionKey: MessageKey
}

export function practiceItemView(item: PracticeItem): PracticeItemView {
  const finished = item.status === 'finished'
  if (item.type === 'case_study') {
    return { title: item.caseStudy.name, typeKey: 'profile.typeCase', detailPath: null, actionPath: null, actionKey: 'practiceList.again' }
  }
  const links = practiceItemLinks(item)
  const actionPath = finished ? links.again : links.practice
  const actionKey: MessageKey = finished ? 'labCta.again' : 'practiceList.continue'
  if (item.type === 'experiment') {
    return { title: item.experiment.name, typeKey: 'profile.typeLab', detailPath: experimentPath(item.experiment.slug), actionPath, actionKey }
  }
  return { title: item.aiLesson.title, typeKey: 'profile.typeAi', detailPath: aiLessonPath(item.aiLesson.slug), actionPath, actionKey }
}
