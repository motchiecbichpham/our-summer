// Contract between client/src/api/types.ts and server/src/types/: the client mirror must match the server
// shapes exactly. The type checks run in `tsc -b` (part of `npm test` and `npm run build`). When you add a type
// or constant on either side, add a line here.
import { describe, expect, expectTypeOf, it } from 'vitest'
import type * as SCase from '../../../server/src/types/caseStudy'
import type * as SLang from '../../../server/src/types/lang'
import type * as SCoach from '../../../server/src/types/coach'
import type * as SHub from '../../../server/src/types/deviceHub'
import type * as SLab from '../../../server/src/types/labPractice'
import type * as SExp from '../../../server/src/types/experiment'
import type * as SPractice from '../../../server/src/types/practice'
import type * as SSim from '../../../server/src/types/simulation'
import type * as SUser from '../../../server/src/types/user'
import { COACH_RULES as server_COACH_RULES, RULE_KIND as server_RULE_KIND, COACH_POSES as server_COACH_POSES } from '../../../server/src/types/coach'
import { HUB_SHELVES as server_HUB_SHELVES } from '../../../server/src/types/deviceHub'
import { MATERIAL_VIEWS as server_MATERIAL_VIEWS } from '../../../server/src/types/experiment'
import * as serverLab from '../../../server/src/types/labPractice'
import { PRACTICE_ACTIONS as server_PRACTICE_ACTIONS, FACT_ACTIONS as server_FACT_ACTIONS } from '../../../server/src/types/simulation'
import * as C from './types'

describe('client API types', () => {
  it('have the same shape as the server types', () => {
    expectTypeOf<C.DeviceKind>().toEqualTypeOf<SCase.DeviceKind>()
    expectTypeOf<C.CaseDomain>().toEqualTypeOf<SCase.CaseDomain>()
    expectTypeOf<C.AgeGroup>().toEqualTypeOf<SCase.AgeGroup>()
    expectTypeOf<C.CaseStudyDevice>().toEqualTypeOf<SCase.CaseStudyDevice>()
    expectTypeOf<C.CaseStudyKit>().toEqualTypeOf<SCase.CaseStudyKit>()
    expectTypeOf<C.CaseStudySummary>().toEqualTypeOf<SCase.CaseStudySummary>()
    expectTypeOf<C.Paginated<string>>().toEqualTypeOf<SCase.Paginated<string>>()
    expectTypeOf<C.ContentLang>().toEqualTypeOf<SLang.ContentLang>()
    expectTypeOf<C.CaseStudyFilters>().toEqualTypeOf<SCase.CaseStudyFilters>()
    expectTypeOf<C.DeviceOption>().toEqualTypeOf<SCase.DeviceOption>()
    expectTypeOf<C.CaseStudyCharacter>().toEqualTypeOf<SCase.CaseStudyCharacter>()
    expectTypeOf<C.CaseStudyDetailDevice>().toEqualTypeOf<SCase.CaseStudyDetailDevice>()
    expectTypeOf<C.CaseStudyDetail>().toEqualTypeOf<SCase.CaseStudyDetail>()
    expectTypeOf<C.CoachRule>().toEqualTypeOf<SCoach.CoachRule>()
    expectTypeOf<C.CoachKind>().toEqualTypeOf<SCoach.CoachKind>()
    expectTypeOf<C.HintLevel>().toEqualTypeOf<SCoach.HintLevel>()
    expectTypeOf<C.CoachPose>().toEqualTypeOf<SCoach.CoachPose>()
    expectTypeOf<C.CoachRequest>().toEqualTypeOf<SCoach.CoachRequest>()
    expectTypeOf<C.CoachReply>().toEqualTypeOf<SCoach.CoachReply>()
    expectTypeOf<C.HubFace>().toEqualTypeOf<SHub.HubFace>()
    expectTypeOf<C.HubDecal>().toEqualTypeOf<SHub.HubDecal>()
    expectTypeOf<C.HubModelPart>().toEqualTypeOf<SHub.HubModelPart>()
    expectTypeOf<C.HubModel>().toEqualTypeOf<SHub.HubModel>()
    expectTypeOf<C.HubShelf>().toEqualTypeOf<SHub.HubShelf>()
    expectTypeOf<C.HubDevice>().toEqualTypeOf<SHub.HubDevice>()
    expectTypeOf<C.HubCategory>().toEqualTypeOf<SHub.HubCategory>()
    expectTypeOf<C.HubDeviceDetail>().toEqualTypeOf<SHub.HubDeviceDetail>()
    expectTypeOf<C.MaterialKind>().toEqualTypeOf<SExp.MaterialKind>()
    expectTypeOf<C.ExperimentTopic>().toEqualTypeOf<SExp.ExperimentTopic>()
    expectTypeOf<C.ExperimentMaterial>().toEqualTypeOf<SExp.ExperimentMaterial>()
    expectTypeOf<C.ExperimentSummary>().toEqualTypeOf<SExp.ExperimentSummary>()
    expectTypeOf<C.ExperimentFilters>().toEqualTypeOf<SExp.ExperimentFilters>()
    expectTypeOf<C.MaterialOption>().toEqualTypeOf<SExp.MaterialOption>()
    expectTypeOf<C.MaterialView>().toEqualTypeOf<SExp.MaterialView>()
    expectTypeOf<C.MaterialImage>().toEqualTypeOf<SExp.MaterialImage>()
    expectTypeOf<C.ExperimentDetailMaterial>().toEqualTypeOf<SExp.ExperimentDetailMaterial>()
    expectTypeOf<C.ExperimentStep>().toEqualTypeOf<SExp.ExperimentStep>()
    expectTypeOf<C.ExperimentSafetyNote>().toEqualTypeOf<SExp.ExperimentSafetyNote>()
    expectTypeOf<C.ExperimentProgressStatus>().toEqualTypeOf<SExp.ExperimentProgressStatus>()
    expectTypeOf<C.ExperimentDetail>().toEqualTypeOf<SExp.ExperimentDetail>()
    expectTypeOf<C.ProgressStatus>().toEqualTypeOf<SPractice.ProgressStatus>()
    expectTypeOf<C.ProgressInfo>().toEqualTypeOf<SPractice.ProgressInfo>()
    expectTypeOf<C.PracticeItemType>().toEqualTypeOf<SPractice.PracticeItemType>()
    expectTypeOf<C.PracticeItem>().toEqualTypeOf<SPractice.PracticeItem>()
    expectTypeOf<C.PracticeList>().toEqualTypeOf<SPractice.PracticeList>()
    expectTypeOf<C.PracticeAction>().toEqualTypeOf<SSim.PracticeAction>()
    expectTypeOf<C.FactAction>().toEqualTypeOf<SSim.FactAction>()
    expectTypeOf<C.FactEnd>().toEqualTypeOf<SSim.FactEnd>()
    expectTypeOf<C.Fact>().toEqualTypeOf<SSim.Fact>()
    expectTypeOf<C.SessionProgress>().toEqualTypeOf<SSim.SessionProgress>()
    expectTypeOf<C.SessionDevice>().toEqualTypeOf<SSim.SessionDevice>()
    expectTypeOf<C.PracticeSession>().toEqualTypeOf<SSim.PracticeSession>()
    expectTypeOf<C.LabRole>().toEqualTypeOf<SLab.LabRole>()
    expectTypeOf<C.LabForm>().toEqualTypeOf<SLab.LabForm>()
    expectTypeOf<C.LabUnit>().toEqualTypeOf<SLab.LabUnit>()
    expectTypeOf<C.LabEffect>().toEqualTypeOf<SLab.LabEffect>()
    expectTypeOf<C.LabSpot>().toEqualTypeOf<SLab.LabSpot>()
    expectTypeOf<C.LabFactAction>().toEqualTypeOf<SLab.LabFactAction>()
    expectTypeOf<C.LabRef>().toEqualTypeOf<SLab.LabRef>()
    expectTypeOf<C.LabPlaceTarget>().toEqualTypeOf<SLab.LabPlaceTarget>()
    expectTypeOf<C.LabFact>().toEqualTypeOf<SLab.LabFact>()
    expectTypeOf<C.LabGoal>().toEqualTypeOf<SLab.LabGoal>()
    expectTypeOf<C.LabReactionInput>().toEqualTypeOf<SLab.LabReactionInput>()
    expectTypeOf<C.LabReaction>().toEqualTypeOf<SLab.LabReaction>()
    expectTypeOf<C.LabItem>().toEqualTypeOf<SLab.LabItem>()
    expectTypeOf<C.LabProgress>().toEqualTypeOf<SLab.LabProgress>()
    expectTypeOf<C.LabSession>().toEqualTypeOf<SLab.LabSession>()
    expectTypeOf<C.LabRuleItem>().toEqualTypeOf<SLab.LabRuleItem>()
    expectTypeOf<C.LabRules>().toEqualTypeOf<SLab.LabRules>()
    expectTypeOf<C.PublicUser>().toEqualTypeOf<SUser.PublicUser>()
    expectTypeOf<C.AuthErrorField>().toEqualTypeOf<SUser.AuthErrorField>()
    expectTypeOf<C.AuthErrorBody>().toEqualTypeOf<SUser.AuthErrorBody>()
    expectTypeOf<C.Profile>().toEqualTypeOf<SUser.Profile>()
    expectTypeOf<C.ProfileErrorField>().toEqualTypeOf<SUser.ProfileErrorField>()
    expectTypeOf<C.ProfileErrorBody>().toEqualTypeOf<SUser.ProfileErrorBody>()
  })

  it('have the same constants as the server', () => {
    expect(C.COACH_RULES).toEqual(server_COACH_RULES)
    expectTypeOf(C.COACH_RULES).toEqualTypeOf(server_COACH_RULES)
    expect(C.RULE_KIND).toEqual(server_RULE_KIND)
    expectTypeOf(C.RULE_KIND).toEqualTypeOf(server_RULE_KIND)
    expect(C.COACH_POSES).toEqual(server_COACH_POSES)
    expectTypeOf(C.COACH_POSES).toEqualTypeOf(server_COACH_POSES)
    expect(C.HUB_SHELVES).toEqual(server_HUB_SHELVES)
    expectTypeOf(C.HUB_SHELVES).toEqualTypeOf(server_HUB_SHELVES)
    expect(C.MATERIAL_VIEWS).toEqual(server_MATERIAL_VIEWS)
    expectTypeOf(C.MATERIAL_VIEWS).toEqualTypeOf(server_MATERIAL_VIEWS)
    expect(C.PRACTICE_ACTIONS).toEqual(server_PRACTICE_ACTIONS)
    expectTypeOf(C.PRACTICE_ACTIONS).toEqualTypeOf(server_PRACTICE_ACTIONS)
    expect(C.FACT_ACTIONS).toEqual(server_FACT_ACTIONS)
    expectTypeOf(C.FACT_ACTIONS).toEqualTypeOf(server_FACT_ACTIONS)
    for (const name of ['LAB_ROLES', 'LAB_FORMS', 'LAB_UNITS', 'LAB_EFFECTS', 'LAB_BUILT_IN_MODELS', 'LAB_SPOTS', 'LAB_FACT_ACTIONS'] as const) {
      expect(C[name]).toEqual(serverLab[name])
    }
    expectTypeOf(C.LAB_ROLES).toEqualTypeOf(serverLab.LAB_ROLES)
    expectTypeOf(C.LAB_FORMS).toEqualTypeOf(serverLab.LAB_FORMS)
    expectTypeOf(C.LAB_UNITS).toEqualTypeOf(serverLab.LAB_UNITS)
    expectTypeOf(C.LAB_EFFECTS).toEqualTypeOf(serverLab.LAB_EFFECTS)
    expectTypeOf(C.LAB_BUILT_IN_MODELS).toEqualTypeOf(serverLab.LAB_BUILT_IN_MODELS)
    expectTypeOf(C.LAB_SPOTS).toEqualTypeOf(serverLab.LAB_SPOTS)
    expectTypeOf(C.LAB_FACT_ACTIONS).toEqualTypeOf(serverLab.LAB_FACT_ACTIONS)
  })
})
