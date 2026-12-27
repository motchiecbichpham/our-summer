import { type PoolClient } from 'pg'
import { pool } from './pool.js'
import {
  awardsFor,
  levelFor,
  type ProposedAward,
  STAR_VALUES,
  type StarAwardKey,
  type StarContentKind,
} from '../stars/award.js'
import { clock } from '../practice/tick.js'
import { type RecallRound } from '../types/learning.js'
import { type ContentLang } from '../types/lang.js'
import { type StarAward, type StarAwardKind, type StarLevel, type StarResult, type StarSummary } from '../types/stars.js'
import { hubImageUrl } from './images.js'
import { translated } from './sql.js'

type Db = Pick<PoolClient, 'query'>

const RECENT_LIMIT = 10

type AwardRow = {
  award: StarAwardKey
  stars: number
  content_kind: StarContentKind
  content_slug: string
  content_title: string | null
  awarded_at: Date
}

const kindOf = (award: StarAwardKey): StarAwardKind =>
  award.startsWith('faster-') ? 'faster' : award.startsWith('recall-') ? 'recall' : (award as StarAwardKind)

const toAward = (row: AwardRow): StarAward => ({
  kind: kindOf(row.award),
  stars: row.stars,
  contentKind: row.content_kind,
  contentSlug: row.content_slug,
  contentTitle: row.content_title,
  awardedAt: row.awarded_at.toISOString(),
})

/**
 * An award's content title in `lang` (a `$n` placeholder), or null when the content is gone or unpublished, so the
 * page never links to a page that 404s. Needs the award aliased `a`.
 */
const titleJoins = (lang: string) => ({
  column: `coalesce(${translated('e', lang, 'name')}, ${translated('cs', lang, 'name')}, ${translated('al', lang, 'title')})
           as content_title`,
  joins: `left join experiment e
            on a.content_kind = 'experiment' and e.slug = a.content_slug and e.status = 'published'
          left join case_study cs
            on a.content_kind = 'case' and cs.slug = a.content_slug and cs.status = 'published'
          left join ai_lesson al
            on a.content_kind = 'ai_lesson' and al.slug = a.content_slug and al.status = 'published'`,
})

type LevelRow = { level: number; min_stars: number; slug: string; name: string; tagline: string; model_md5: string }

async function loadLevels(db: Db, lang: ContentLang): Promise<StarLevel[]> {
  const result = await db.query<LevelRow>(
    `select l.level, l.min_stars, d.slug, ${translated('d', '$1', 'name')} as name,
            ${translated('l', '$1', 'tagline')} as tagline, md5(d.model::text) as model_md5
       from star_level l join hub_device d on d.id = l.hub_device_id
      order by l.level`,
    [lang],
  )
  return result.rows.map((row) => ({
    level: row.level,
    minStars: row.min_stars,
    name: row.name,
    tagline: row.tagline,
    imageUrl: hubImageUrl(row.slug, 'front-right', row.model_md5),
  }))
}

async function totalFor(db: Db, userId: number): Promise<number> {
  const result = await db.query<{ total: number }>(
    'select coalesce(sum(stars), 0)::int as total from star_award where user_id = $1',
    [userId],
  )
  return result.rows[0]?.total ?? 0
}

export type FinishedAttempt = {
  kind: StarContentKind
  slug: string
  /** `finished_at` was null before this save. */
  firstFinish: boolean
  mistakes: number
  seconds: number
  /** `best_seconds` before this save's update. */
  previousBest: number | null
}

/**
 * Awards the stars a finished attempt earned. Runs inside the save transaction, under the progress row lock that
 * `withProgress` holds, so the `faster` count can't race. The result lists only the rows actually inserted.
 */
export async function insertAwards(db: Db, userId: number, attempt: FinishedAttempt, lang: ContentLang): Promise<StarResult> {
  const faster = await db.query<{ n: number }>(
    `select count(*)::int as n from star_award
      where user_id = $1 and content_kind = $2 and content_slug = $3 and award like 'faster-%'`,
    [userId, attempt.kind, attempt.slug],
  )
  const proposed = awardsFor({ ...attempt, fasterCount: faster.rows[0]?.n ?? 0 })
  return insertProposed(db, userId, attempt.kind, attempt.slug, proposed, lang)
}

/** The stars of a "Remember it?" round with every answer right (docs/specs/lab-learning-loop.md, BR-3). */
export async function insertRecallAward(
  db: Db,
  userId: number,
  slug: string,
  round: RecallRound,
  lang: ContentLang,
  kind: StarContentKind = 'experiment',
): Promise<StarResult> {
  return insertProposed(db, userId, kind, slug, [{ award: `recall-${round}`, stars: STAR_VALUES.recall }], lang)
}

/**
 * Inserts the proposed awards, in their order. `on conflict do nothing` is the guard against double awards: the
 * result lists only the rows actually inserted.
 */
async function insertProposed(
  db: Db,
  userId: number,
  kind: StarContentKind,
  slug: string,
  proposed: ProposedAward[],
  lang: ContentLang,
): Promise<StarResult> {
  const totalBefore = await totalFor(db, userId)
  let inserted: AwardRow[] = []
  if (proposed.length > 0) {
    const { column, joins } = titleJoins('$6')
    const result = await db.query<AwardRow>(
      `with new_award as (
         insert into star_award (user_id, content_kind, content_slug, award, stars, awarded_at)
         select $1, $2, $3, p.award, p.stars, $7 from unnest($4::text[], $5::int[]) as p(award, stars)
         on conflict do nothing
         returning award, stars, content_kind, content_slug, awarded_at
       )
       select a.award, a.stars, a.content_kind, a.content_slug, a.awarded_at, ${column}
         from new_award a ${joins}`,
      [userId, kind, slug, proposed.map((p) => p.award), proposed.map((p) => p.stars), lang, clock.now()],
    )
    // Keep the rules' order (first, clean, faster), which is how the dialog lists them.
    const order = proposed.map((p) => p.award)
    inserted = result.rows.sort((a, b) => order.indexOf(a.award) - order.indexOf(b.award))
  }

  const totalAfter = totalBefore + inserted.reduce((sum, row) => sum + row.stars, 0)
  const levels = await loadLevels(db, lang)
  return {
    awards: inserted.map(toAward),
    totalBefore,
    totalAfter,
    levelBefore: levelFor(totalBefore, levels),
    levelAfter: levelFor(totalAfter, levels),
  }
}

export async function getSummary(userId: number, lang: ContentLang): Promise<StarSummary> {
  const { column, joins } = titleJoins('$2')
  const [total, recent, levels] = await Promise.all([
    totalFor(pool, userId),
    pool.query<AwardRow>(
      `select a.award, a.stars, a.content_kind, a.content_slug, a.awarded_at, ${column}
         from star_award a ${joins}
        where a.user_id = $1
        order by a.awarded_at desc, a.award
        limit ${RECENT_LIMIT}`,
      [userId, lang],
    ),
    loadLevels(pool, lang),
  ])
  return { total, level: levelFor(total, levels), levels, recent: recent.rows.map(toAward) }
}
