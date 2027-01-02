export type DeviceKind = "sensor" | "actuator" | "controller" | "connectivity" | "component";
export type CaseDomain =
  "smart_home" | "smart_city" | "smart_farm" | "health" | "environment";
export type AgeGroup = "primary" | "secondary" | "high_school";

export type CaseStudyDevice = {
  slug: string;
  name: string;
  kind: DeviceKind;
  quantity: number;
};

export type CaseStudyKit = {
  slug: string;
  name: string;
  maker: string;
  url: string | null;
};

export type CaseStudySummary = {
  id: number;
  slug: string;
  name: string;
  shortDescription: string;
  coverImage: { url: string; alt: string };
  locationName: string;
  countryCode: string;
  domain: CaseDomain;
  ageGroup: AgeGroup;
  difficulty: number;
  estimatedMinutes: number;
  devices: CaseStudyDevice[];
  kit: CaseStudyKit | null;
};

export type Paginated<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type ContentLang = "en" | "fr" | "vi";

export type CaseStudyFilters = {
  q: string | null;
  ages: AgeGroup[];
  difficulties: number[];
  devices: string[];
  lang: ContentLang;
};

export type DeviceOption = {
  slug: string;
  name: string;
  kind: DeviceKind;
};

export type LifeScienceTopic = "plants" | "animals" | "human_body" | "ecosystems_life_cycles";

export type LifeScienceCourseSummary = {
  id: number;
  slug: string;
  name: string;
  shortDescription: string;
  coverImage: { url: string; alt: string };
  topic: LifeScienceTopic;
  ageGroup: AgeGroup;
  difficulty: number;
  estimatedMinutes: number;
  lessonCount: number;
};

export type LifeScienceLesson = { position: number; title: string };

export type LifeScienceCourseDetail = Omit<LifeScienceCourseSummary, "lessonCount"> & { lessons: LifeScienceLesson[] };

export type ExerciseTopic = LifeScienceTopic | "living_things";
export type ExerciseAgeRange = "3-5" | "6-8" | "9-10" | "11-12";
export type ExerciseKind =
  | "match"
  | "choose"
  | "move"
  | "order"
  | "outdoor"
  | "count"
  | "riddle"
  | "draw"
  | "quiz"
  | "sort"
  | "hands_on"
  | "investigate"
  | "think"
  | "compare"
  | "fill_gaps"
  | "calculate";

/** The book behind an exercise. `adapted`: it follows the book closely, so the licence requires the credit. */
export type ExerciseCredit = {
  title: string;
  people: string;
  licence: string;
  licenceUrl: string;
  sourceUrl: string;
  adapted: boolean;
};

export type LifeScienceExerciseSummary = {
  id: number;
  slug: string;
  name: string;
  task: string;
  coverImage: { url: string; alt: string };
  topic: ExerciseTopic;
  ageRange: ExerciseAgeRange;
  difficulty: number;
  kind: ExerciseKind;
  durationMinutes: number | null;
};

/** A question the child answers on the page. `correct`: the right options by position. `accept`: the best answer first. */
export type ExerciseQuestion =
  | { type: "choice"; prompt: string; options: string[]; correct: number[] }
  | { type: "text"; prompt: string; accept: string[] };

export type LifeScienceExerciseDetail = LifeScienceExerciseSummary & {
  answer: string;
  credit: ExerciseCredit;
  questions: ExerciseQuestion[];
};

export type MaterialKind = "ingredient" | "equipment";
export type ExperimentTopic =
  "acid_base" | "gases" | "colour_change" | "mixtures" | "crystals" | "redox";

export type ExperimentMaterial = {
  slug: string;
  name: string;
  kind: MaterialKind;
};

export type ExperimentSummary = {
  id: number;
  slug: string;
  name: string;
  shortDescription: string;
  coverImage: { url: string; alt: string };
  topic: ExperimentTopic;
  ageGroup: AgeGroup;
  difficulty: number;
  estimatedMinutes: number;
  stepCount: number;
  materials: ExperimentMaterial[];
};

export type ExperimentFilters = {
  q: string | null;
  ages: AgeGroup[];
  difficulties: number[];
  materials: string[];
  lang: ContentLang;
};

export type MaterialOption = ExperimentMaterial;

export const MATERIAL_VIEWS = [
  "front-right",
  "back-right",
  "back-left",
  "front-left",
  "top",
  "bottom",
] as const;

export type MaterialView = (typeof MATERIAL_VIEWS)[number];

export type MaterialImage = { view: MaterialView; url: string };

/** The units an experiment's material list counts in (`experiment.materials[].unit`). */
export const MATERIAL_UNITS = ['piece', 'cup', 'tbsp', 'tsp', 'drop', 'squirt', 'splash', 'pinch', 'ml', 'g'] as const;
export type MaterialUnit = (typeof MATERIAL_UNITS)[number];

/** How much of a material: `quantity` of `unit` (both or neither), and `amount`, a free note ("from ¼ cabbage"). */
export type ExperimentDetailMaterial = ExperimentMaterial & {
  quantity: number | null;
  unit: MaterialUnit | null;
  amount: string | null;
  images: MaterialImage[];
};

export type ExperimentStep = { position: number; text: string };

export type ExperimentSafetyNote = { position: number; text: string };

export type ExperimentProgressStatus = "in_progress" | "finished";

export type ExperimentDetail = {
  id: number;
  slug: string;
  name: string;
  shortDescription: string;
  coverImage: { url: string; alt: string };
  topic: ExperimentTopic;
  ageGroup: AgeGroup;
  difficulty: number;
  estimatedMinutes: number;
  phenomenon: string;
  needsAdult: boolean;
  /** It has a virtual lab. Without one (it needs heat or wiring), the page offers no way into the lab. */
  hasLab: boolean;
  materials: ExperimentDetailMaterial[];
  steps: ExperimentStep[];
  safety: ExperimentSafetyNote[];
  learnerCount: number;
  myStatus: ExperimentProgressStatus | null;
  /** The guess before the answer (docs/specs/lab-learning-loop.md); null when the experiment has none. */
  prediction: PredictionView | null;
  /** A due "Remember it?" round, for the signed-in student; null otherwise. */
  recall: RecallView | null;
};

export type CaseStudyCharacter = {
  name: string;
  role: string;
  description: string | null;
  avatarUrl: string | null;
};

export type CaseStudyDetailDevice = CaseStudyDevice & {
  shortDescription: string;
  purpose: string | null;
};

export type CaseStudyDetail = Omit<CaseStudySummary, "devices"> & {
  story: {
    setting: string;
    problem: string;
    stakes: string;
    realWorldNote: string | null;
  };
  mission: string;
  characters: CaseStudyCharacter[];
  devices: CaseStudyDetailDevice[];
  learnerCount: number;
  myStatus: ProgressStatus | null;
};

export type PublicUser = {
  id: number;
  nickname: string;
  email: string;
  preferredLang: ContentLang;
  /** May create, edit and delete case studies and experiments (/api/admin). */
  isAdmin: boolean;
  /** Asked at sign-up; null for accounts made before it (docs/specs/home-onboarding.md). */
  ageGroup: AgeGroup | null;
  /** When the Home product tour was first finished or skipped (ISO), or null (docs/specs/product-tour.md). */
  tourDoneAt: string | null;
};

export type AuthErrorField = "nickname" | "email" | "password" | "ageGroup";

/** Body of sign-up and sign-in sent with `X-Session-Transport: bearer` (docs/specs/accounts-sign-in.md, Mobile sessions). */
export type AuthResponse = { user: PublicUser; token: string };

export type Profile = PublicUser & { createdAt: string };

export type ProfileErrorField = AuthErrorField | "currentPassword" | "lang";

export type ProgressStatus = "in_progress" | "finished";

export type ProgressInfo = {
  status: ProgressStatus;
  startedAt: string;
  lastOpenedAt: string;
  finishedAt: string | null;
};

export type PracticeItemType = "case_study" | "experiment" | "ai_lesson";

export type PracticeItem = ProgressInfo &
  (
    | { type: "case_study"; caseStudy: CaseStudySummary }
    | { type: "experiment"; experiment: ExperimentSummary; recallDue: boolean }
    | { type: "ai_lesson"; aiLesson: AiLessonSummary; recallDue: boolean }
  );

export type PracticeList = {
  items: PracticeItem[];
  counts: { all: number; inProgress: number; finished: number };
};

export const PRACTICE_ACTIONS = [
  "connect",
  "connect_cable",
  "connect_wire",
  "plug_in",
  "unplug",
  "insert",
  "remove",
  "attach",
  "detach",
  "mount",
  "secure",
  "tighten",
  "loosen",
  "push",
  "pull",
] as const;
export type PracticeAction = (typeof PRACTICE_ACTIONS)[number];

export const FACT_ACTIONS = [
  "connect",
  "connect_cable",
  "connect_wire",
  "plug_in",
  "insert",
  "attach",
  "mount",
  "secure",
  "tighten",
  "push",
] as const;
export type FactAction = (typeof FACT_ACTIONS)[number];

export type FactEnd = {
  device: string;
  instance: number;
  anchor: string | null;
};

export type Fact = { action: FactAction; subject: FactEnd; target?: FactEnd };

export type SessionProgress = {
  status: ProgressStatus;
  attempt: number;
  board: Fact[] | null;
  boardVersion: number;
  activeSeconds: number;
  mistakes: number;
  bestSeconds: number | null;
  attemptFinishedAt: string | null;
};

export type SessionDevice = {
  slug: string;
  name: string;
  kind: DeviceKind;
  quantity: number;
  shortDescription: string;
  purpose: string | null;
};

export type PracticeSession = {
  caseStudy: {
    slug: string;
    name: string;
    mission: string;
    estimatedMinutes: number;
    kit: CaseStudyKit | null;
    outputImage: { url: string; alt: string } | null;
  };
  devices: SessionDevice[];
  start: Fact[];
  goal: Fact[];
  progress: SessionProgress;
  coachEnabled: boolean;
};

export const COACH_RULES = [
  "asked",
  "hover_wrong",
  "repeat_mistake",
  "stuck_errors",
  "wrong_order",
  "going_in_circles",
  "idle",
  "first_mistake",
  "milestone",
  "fixed_streak",
] as const;
export type CoachRule = (typeof COACH_RULES)[number];

export type CoachKind = "guide" | "warn" | "cheer";

export const RULE_KIND: Record<CoachRule, CoachKind> = {
  asked: "guide",
  hover_wrong: "warn",
  repeat_mistake: "warn",
  stuck_errors: "guide",
  wrong_order: "warn",
  going_in_circles: "guide",
  idle: "guide",
  first_mistake: "guide",
  milestone: "cheer",
  fixed_streak: "cheer",
};

export type HintLevel = 1 | 2 | 3;

export const COACH_POSES = ["point", "nod", "shake", "hop", "think"] as const;
export type CoachPose = (typeof COACH_POSES)[number];

export type CoachRequest = {
  lang: ContentLang;
  attempt: number;
  rule: CoachRule;
  level: HintLevel;
  goalIndex: number | null;
  device: string | null;
  tried: Fact | null;
  progress: { done: number; total: number; errors: number };
  recent: string[];
};

export type CoachReply =
  | { id: string; source: "llm"; text: string; pose: CoachPose }
  | { source: "template" };

export type HubFace = "front" | "back" | "right" | "left" | "top" | "bottom";

export type HubDecal = {
  face: HubFace;
  color?: string;
  depth?: number;
  line?: boolean;
} & (
  | { rect: [x: number, y: number, w: number, h: number] }
  | { disc: [x: number, y: number, dia: number] }
  | {
      label: [x: number, y: number, w: number, h: number];
      text: string;
      size?: number;
      weight?: number;
    }
);

export type HubModelPart = {
  id?: string;
  color: string;
  line?: boolean;
  rotate?: [x: number, y: number, z: number];
} & (
  | {
      box: [
        cx: number,
        cy: number,
        cz: number,
        w: number,
        h: number,
        d: number,
      ];
      decals?: HubDecal[];
    }
  | {
      cyl: {
        at: [x: number, y: number, z: number];
        dia: number;
        len: number;
        axis?: "x" | "y" | "z";
        seg?: number;
      };
    }
);

/** A marker on a model (spec y is down): OPENING is where a container's mouth or a surface's top is. */
export type HubMarker = { name: string; at: [number, number, number]; dir: string | [number, number, number] };

export type HubModel = { parts: HubModelPart[]; markers?: HubMarker[] };

/** `toy` holds the achievement badges: the API serves it, the Device Hub page shows no tab for it. */
export const HUB_SHELVES = ["iot", "lab", "toy"] as const;
export type HubShelf = (typeof HUB_SHELVES)[number];

export type HubDevice = {
  slug: string;
  name: string;
  role: string;
  modelledOn: string;
  /** Front-right SVG of the object, drawn from its model. */
  imageUrl: string;
};

export type HubCategory = {
  slug: string;
  name: string;
  devices: HubDevice[];
};

export type HubDeviceDetail = HubDevice & {
  category: { slug: string; name: string; shelf: HubShelf };
  model: HubModel;
};

export const LAB_ROLES = ["substance", "container", "measure", "surface", "stirrer"] as const;
export type LabRole = (typeof LAB_ROLES)[number];

export const LAB_FORMS = ["powder", "liquid", "gel", "solid"] as const;
export type LabForm = (typeof LAB_FORMS)[number];

export const LAB_UNITS = ["tbsp", "tsp", "drop", "squirt", "splash", "piece"] as const;
export type LabUnit = (typeof LAB_UNITS)[number];

export const LAB_EFFECTS = ["bubbles", "foam", "colour", "fizz", "crystals", "layers", "swirl", "scatter", "float", "inflate", "swell", "clumps", "thicken", "shine"] as const;
export type LabEffect = (typeof LAB_EFFECTS)[number];

export const LAB_SPOTS = [
  "table-left",
  "table-centre",
  "table-right",
  "table-back-left",
  "table-back-right",
] as const;
export type LabSpot = (typeof LAB_SPOTS)[number];

export const LAB_FACT_ACTIONS = ["place", "add", "stir"] as const;
export type LabFactAction = (typeof LAB_FACT_ACTIONS)[number];

export type LabRef = { item: string; instance: number };

export type LabPlaceTarget = { spot: LabSpot } | LabRef;

export type LabFact =
  | { action: "place"; subject: LabRef; target: LabPlaceTarget }
  | { action: "add"; subject: { item: string }; target: LabRef; units: number; seq: number }
  | { action: "stir"; target: LabRef; seq: number };

export type LabGoal = {
  step: number;
  action: LabFactAction;
  subject: string | null;
  target: string | null;
  instance: number | null;
  minUnits: number | null;
  maxUnits: number | null;
};

export type LabReactionInput = { item: string; minUnits: number };

export type LabReaction = { effect: LabEffect; isGoal: boolean; inputs: LabReactionInput[]; colourToken: string | null };

export type LabItem = {
  slug: string;
  name: string;
  kind: MaterialKind;
  roles: LabRole[];
  form: LabForm | null;
  unit: LabUnit | null;
  measure: string | null;
  capacity: number | null;
  colourToken: string | null;
  /** The Device Hub object the bench draws this item with. */
  hubDevice: string;
  description: string;
  quantity: number;
  startsOn: "shelf" | "table";
};

export type LabProgress = {
  status: ProgressStatus;
  attempt: number;
  bench: LabFact[] | null;
  benchVersion: number;
  activeSeconds: number;
  mistakes: number;
  bestSeconds: number | null;
  attemptFinishedAt: string | null;
};

export type LabSession = {
  experiment: {
    slug: string;
    name: string;
    shortDescription: string;
    phenomenon: string;
    estimatedMinutes: number;
    needsAdult: boolean;
    coverImage: { url: string; alt: string };
  };
  steps: { position: number; text: string }[];
  safety: { position: number; text: string }[];
  items: LabItem[];
  start: LabFact[];
  goal: LabGoal[];
  reactions: LabReaction[];
  progress: LabProgress;
  coachEnabled: boolean;
  /** The guess and the What ifs (docs/specs/lab-learning-loop.md). */
  learning: LabLearning;
};

export type LabRuleItem = Pick<LabItem, "slug" | "roles" | "capacity" | "colourToken" | "quantity">;

export type LabRules = { items: LabRuleItem[]; start: LabFact[]; goal: LabGoal[]; reactions: LabReaction[] };

// Errors: every error response is `{ error: { code, message, details } }`; mirrors server/src/types/errors.ts.

export type ApiErrorCode =
  | "bad_request"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "not_started"
  | "attempt_over"
  | "stale_progress"
  | "payload_too_large"
  | "unsupported_media_type"
  | "validation_failed"
  | "rate_limited"
  | "internal_error"
  | "service_unavailable";

export type ApiErrorDetailCode = "invalid" | "taken" | "incorrect" | "content_rule";

export type ApiErrorDetail = { field: string; message: string; code: ApiErrorDetailCode };

export type ApiError = { code: ApiErrorCode; message: string; details: ApiErrorDetail[] };

export type ApiErrorBody = { error: ApiError };

// Admin (/api/admin): mirrors server/src/types/admin.ts.
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
export type JsonObject = { [key: string]: JsonValue };

export type ContentStatus = "draft" | "published";

/** FR and VI text of an object's fields, by stored (snake_case) field name. English is in the object itself. */
export type AdminTranslations = { fr?: Record<string, string>; vi?: Record<string, string> };

export type AdminCharacter = {
  name: string;
  role: string;
  description: string | null;
  avatar_url: string | null;
  translations?: AdminTranslations;
};

/** A case device: a Device Hub object on the IoT shelf, how many, and what it does in the build. */
export type AdminDeviceLink = { device: string; quantity: number; purpose: string | null; translations?: AdminTranslations };

/** An experiment material: a Device Hub object on the lab shelf, `quantity` of `unit` (both or neither), a free note. */
export type AdminMaterialLink = {
  material: string;
  quantity: number | null;
  unit: MaterialUnit | null;
  amount: string | null;
  translations?: AdminTranslations;
};

/** A step or a safety rule. */
export type AdminTextItem = { text: string; translations?: AdminTranslations };

export type AdminContentSummary = {
  slug: string;
  name: string;
  status: ContentStatus;
  updatedAt: string;
};

/** The two content kinds the admin edits, by their API path segment. Client-only: the server names its admin paths in `server/src/db/admin.ts` without a type. */
export type AdminKind = "case-studies" | "experiments";

export type AdminCoverImageType = "image/jpeg" | "image/png" | "image/webp" | "image/svg+xml";

export type AdminCoverUpload = { type: AdminCoverImageType; data: string };

export type AdminCaseStudyFields = {
  slug: string;
  status: ContentStatus;
  name: string;
  shortDescription: string;
  storySetting: string;
  storyProblem: string;
  storyStakes: string;
  realWorldNote: string | null;
  mission: string;
  coverImageAlt: string;
  locationName: string;
  countryCode: string;
  domain: CaseDomain;
  ageGroup: AgeGroup;
  difficulty: number;
  estimatedMinutes: number;
  kitSlug: string | null;
  outputImageUrl: string | null;
  outputImageAlt: string | null;
  translations: AdminTranslations;
  characters: AdminCharacter[];
  devices: AdminDeviceLink[];
  practice: JsonObject;
};

export type AdminExperimentFields = {
  slug: string;
  status: ContentStatus;
  name: string;
  shortDescription: string;
  phenomenon: string;
  coverImageAlt: string;
  topic: ExperimentTopic;
  ageGroup: AgeGroup;
  difficulty: number;
  estimatedMinutes: number;
  needsAdult: boolean;
  translations: AdminTranslations;
  materials: AdminMaterialLink[];
  steps: AdminTextItem[];
  safety: AdminTextItem[];
  practice: JsonObject;
};

export type AdminCaseStudy = AdminCaseStudyFields & { coverImageUrl: string | null; updatedAt: string };
export type AdminExperiment = AdminExperimentFields & { coverImageUrl: string | null; updatedAt: string };

/** A create or an update: no slug (a create makes it from the name, an update keeps it). */
export type AdminCaseStudyInput = Omit<AdminCaseStudyFields, 'slug'> & { cover?: AdminCoverUpload | null };
export type AdminExperimentInput = Omit<AdminExperimentFields, 'slug'> & { cover?: AdminCoverUpload | null };

export type AdminProblem = { object: string; path: string; message: string };

// Device Hub drafts (/api/admin/hub-drafts), mirrors server/src/types/hubDraft.ts.
export const HUB_DRAFT_SHELVES = ['iot', 'lab'] as const satisfies readonly HubShelf[];
export type HubDraftShelf = (typeof HUB_DRAFT_SHELVES)[number];

export const HUB_DRAFT_STATUSES = ['designing', 'ready', 'failed', 'confirmed', 'discarded'] as const;
export type HubDraftStatus = (typeof HUB_DRAFT_STATUSES)[number];

/** Why a draft failed: the agent declined the request (the admin can answer it), or the run itself broke. */
export type HubDraftFailure = 'agent' | 'run';

export const HUB_DRAFT_STEPS = ['researching', 'modelling', 'rendering', 'checking'] as const;
export type HubDraftStep = (typeof HUB_DRAFT_STEPS)[number];

export type HubDraftAssumption = { text: string; unverified: boolean };

export type HubDraftRound = { comment: string; at: string };

export type HubDraftSim = { archetype: string; pins: string[]; behaviour: string[]; source: string | null };

type HubDraftTexts = { name: string; role: string; modelled_on: string };

export type HubDraftModel = HubModel & { sim?: { [key: string]: unknown } };

export type HubDraftResult = {
  slug: string;
  shelf: HubDraftShelf;
  category: string;
  name: string;
  role: string;
  modelledOn: string;
  model: HubDraftModel;
  translations: { fr: HubDraftTexts; vi: HubDraftTexts };
  assumptions: HubDraftAssumption[];
  sim: HubDraftSim | null;
};

export type HubDraft = {
  id: string;
  shelf: HubDraftShelf;
  name: string;
  description: string;
  status: HubDraftStatus;
  failure: HubDraftFailure | null;
  slug: string | null;
  result: HubDraftResult | null;
  /** Shown when failed; on a confirmed draft, the seed file that could not be written. */
  error: string | null;
  rounds: HubDraftRound[];
  images: MaterialImage[];
  createdAt: string;
  updatedAt: string;
};

export type HubDraftSummary = Pick<HubDraft, 'id' | 'shelf' | 'name' | 'status' | 'updatedAt'>;

export type HubDraftEvent =
  | { type: 'snapshot'; draft: HubDraft }
  | { type: 'progress'; step: HubDraftStep; detail: string }
  | { type: 'ready'; draft: HubDraft }
  | { type: 'failed'; draft: HubDraft };

export type HubDraftCreateInput = { shelf: HubDraftShelf; name: string; description: string };

export type HubDraftConfirmed = { slug: string; seedError: string | null };

// --- Summer Stars (server/src/types/stars.ts, docs/specs/achievements.md) ---

export type StarLevel = {
  level: number;
  minStars: number;
  /** The toy's hub_device name, in the request's language. */
  name: string;
  tagline: string;
  /** The toy's front-right view: /api/device-hub/:slug/images/front-right. */
  imageUrl: string;
};

export type StarAwardKind = 'first' | 'clean' | 'faster' | 'recall';

export type StarAward = {
  kind: StarAwardKind;
  stars: number;
  contentKind: 'case' | 'experiment' | 'ai_lesson';
  contentSlug: string;
  /** null when the content was removed (or is no longer published). */
  contentTitle: string | null;
  awardedAt: string;
};

export type StarSummary = {
  total: number;
  /** The current level, 1 to 8. */
  level: number;
  /** All 8 levels, in order. */
  levels: StarLevel[];
  /** Newest first, at most 10. */
  recent: StarAward[];
};

/** Returned with the save that finished an attempt. */
export type StarResult = {
  /** This attempt's new awards; may be empty. */
  awards: StarAward[];
  totalBefore: number;
  totalAfter: number;
  levelBefore: number;
  levelAfter: number;
};

/** One week of a student (docs/specs/mobile-achievements.md, section 6). */
export type WeeklyStars = {
  /** The week's Monday, YYYY-MM-DD. */
  weekStart: string;
  studySeconds: number;
  starsEarned: number;
  /** Missions finished for the first time that week. */
  missionsFinished: number;
  /** Always 7, Monday to Sunday. */
  days: { date: string; seconds: number }[];
};

/** The one item Home suggests (docs/specs/home-onboarding.md, "GET /api/home"). */
export type HomeSuggestion = {
  kind: "case-study" | "experiment";
  slug: string;
  /** In the asked language, English fallback field by field. */
  title: string;
  coverImageUrl: string | null;
  difficulty: 1 | 2 | 3;
  estimatedMinutes: number;
  /** Experiments only; false for case studies. */
  needsAdult: boolean;
  /** The item's own range, so the page can say it's for younger students. */
  ageGroup: AgeGroup;
  matchesAgeGroup: boolean;
  status: "not_started" | "in_progress" | "finished";
};

export type HomeResponse = {
  ageGroup: AgeGroup | null;
  /** Null only when the student has no age range or nothing is published. */
  suggestion: HomeSuggestion | null;
};

// --- The lab learning loop (server/src/types/learning.ts, docs/specs/lab-learning-loop.md) ---

/** An answer option as the student sees it: never says whether it is right. */
export type LearningOption = { id: string; text: string };

export type LearningGuess = { optionId: string; correct: boolean };

export type PredictionView = {
  question: string;
  options: LearningOption[];
  myGuess: LearningGuess | null;
  /** Only once the student has guessed or finished the lab. */
  correctOptionId: string | null;
};

export type RecallQuestion = { id: string; text: string; options: LearningOption[] };

export type RecallRound = 1 | 2 | 3;

export type RecallView = { round: RecallRound; questions: RecallQuestion[] };

export type PredictionResult = { myGuess: LearningGuess; correctOptionId: string; phenomenon: string };

export type RecallAnswer = { questionId: string; optionId: string };

export type RecallResult = {
  results: { questionId: string; correct: boolean; correctOptionId: string; why: string }[];
  stars: StarResult | null;
  nextDueAt: string | null;
};

export type WhatIfSwap = { from: string; to: string };

export type WhatIfWatch = { item: string; instance: number | null };

export type WhatIfChange = { remove: string[]; swap: WhatIfSwap[] };

export type WhatIfView = WhatIfChange & {
  id: string;
  label: string;
  question: string;
  options: LearningOption[];
  watch: WhatIfWatch;
  done: boolean;
  myGuess: string | null;
};

export type LabLearning = {
  prediction: {
    question: string;
    options: LearningOption[];
    myGuess: LearningGuess | null;
    /** The lab attempt the guess was made in (null: on the detail page, or none). */
    guessedInAttempt: number | null;
  } | null;
  whatIfs: WhatIfView[];
};

export type WhatIfResult = { correct: boolean; correctOptionId: string; why: string };

export type WhatIfOutcome = { effect: LabEffect | 'none'; colourToken: string | null };

// --- AI Basics (server/src/types/aiBasics.ts, docs/specs/ai-basics.md) ---

export const AI_MODES = ['sort', 'train', 'sequence', 'next-word', 'story'] as const
export type AiMode = (typeof AI_MODES)[number]

// --- Activities (the rules each mode runs on; text already in the request's language) ---

/** `means`: what belongs in the bin, in a few words. */
export type AiBin = { id: string; label: string; means: string }
/** A Sort card: `bin` is the right bin, `why` the line shown when it lands in a wrong one. */
export type AiCard = { id: string; emoji: string; label: string; bin: string; why: string }
export type AiSortActivity = { mode: 'sort'; bins: AiBin[]; cards: AiCard[] }

export type AiClass = { id: string; emoji: string; label: string }
/** A Train example or test item: what it is (`answer`, a class id) and the features the machine compares. */
export type AiSample = { id: string; emoji: string; label: string; answer: string; features: number[] }
export type AiTrainActivity = {
  mode: 'train'
  classes: AiClass[]
  examples: AiSample[]
  tests: AiSample[]
  /** The examples already in the training set when the lesson starts. */
  start: string[]
  /** Right labels out of the test set that finish the lesson. */
  target: number
}

/** A Sequence step: it fails (with `fail`) when a step it `needs` has not run before it. */
export type AiStep = { id: string; label: string; needs: string[]; fail: string }
export type AiSequenceActivity = {
  mode: 'sequence'
  steps: AiStep[]
  /** The steps a run must play for the robot to reach the goal. */
  goal: string[]
  /** What the robot says when a run plays every goal step but stops short ("The sandwich isn't finished"). */
  unfinished: string
  success: string
}

export type AiWord = { id: string; text: string }
export type AiNextWord = { word: string; percent: number }
/** The machine's table: after `word`, its 3 likeliest next words, most likely first. */
export type AiWordRow = { word: string; next: AiNextWord[] }
/** `likely`: pick any of the 3; `unlikely`: always pick the least likely one. */
export type AiSentence = { id: string; kind: 'likely' | 'unlikely'; start: string; length: number }
export type AiNextWordActivity = { mode: 'next-word'; words: AiWord[]; table: AiWordRow[]; sentences: AiSentence[] }

/** What a character can do in a scene, and what happens then. A `good` choice moves the story on. */
export type AiChoice = { id: string; text: string; good: boolean; result: string }
export type AiScene = { id: string; text: string; choices: AiChoice[] }
export type AiStoryActivity = { mode: 'story'; scenes: AiScene[] }

export type AiActivity = AiSortActivity | AiTrainActivity | AiSequenceActivity | AiNextWordActivity | AiStoryActivity

// --- States (what the student did; saved as is) ---

export type AiPlacement = { card: string; bin: string }
export type AiSortState = { mode: 'sort'; placed: AiPlacement[] }
/** `tests`: the training set at each press of "Test it", oldest first. */
export type AiTrainState = { mode: 'train'; training: string[]; tests: string[][] }
/** `runs`: the program at each press of "Run", oldest first. */
export type AiSequenceState = { mode: 'sequence'; program: string[]; runs: string[][] }
export type AiSentenceState = { sentence: string; words: string[] }
export type AiNextWordState = { mode: 'next-word'; sentences: AiSentenceState[] }
export type AiPick = { scene: string; choice: string }
/** `picks`: every choice made, oldest first; a scene is over at its first good one. */
export type AiStoryState = { mode: 'story'; picks: AiPick[] }

export type AiState = AiSortState | AiTrainState | AiSequenceState | AiNextWordState | AiStoryState

// --- Lessons ---

export type AiLessonStatus = ProgressStatus | 'not_started'

export type AiLessonSummary = {
  slug: string
  level: AgeGroup
  /** The curriculum unit, 1 to 8: the same units come back at every level. */
  unit: number
  /** The lesson's place in its level, from 1. */
  number: number
  title: string
  summary: string
  mode: AiMode
  minutes: number
  hasActivity: boolean
  /** null for a signed-out visitor. */
  status: AiLessonStatus | null
  recallDue: boolean
}

export type AiLessonList = { data: AiLessonSummary[] }

export type AiLessonDetail = {
  slug: string
  level: AgeGroup
  unit: number
  number: number
  /** Lessons in this level. */
  total: number
  title: string
  summary: string
  /** What the student learns. */
  goal: string
  /** What to do in the activity, and when it is done. */
  task: string
  hook: string
  bigIdea: string
  /** An example solved step by step, shown before the activity (Primary only). */
  workedExample: string | null
  /** Something to do away from the app. */
  mission: string
  mode: AiMode
  minutes: number
  hasActivity: boolean
  status: AiLessonStatus | null
  prediction: PredictionView | null
  recall: RecallView | null
  next: { slug: string; title: string } | null
}

export type AiPredictionResult = {
  myGuess: { optionId: string; correct: boolean }
  correctOptionId: string
  why: string
}

// --- The activity session ---

export type AiProgress = {
  status: ProgressStatus
  attempt: number
  state: AiState | null
  stateVersion: number
  activeSeconds: number
  mistakes: number
  bestSeconds: number | null
  attemptFinishedAt: string | null
}

export type AiWhatIfView = {
  id: string
  label: string
  question: string
  options: LearningOption[]
  /** The changed run the student watches (null: a question to think about, with no run). */
  state: AiState | null
  done: boolean
  myGuess: string | null
}

export type AiSessionLearning = {
  prediction: {
    question: string
    options: LearningOption[]
    myGuess: { optionId: string; correct: boolean } | null
  } | null
  whatIfs: AiWhatIfView[]
}

export type AiSession = {
  lesson: {
    slug: string
    level: AgeGroup
    number: number
    title: string
    goal: string
    task: string
    hook: string
    summary: string
    bigIdea: string
    minutes: number
    workedExample: string | null
  }
  activity: AiActivity
  progress: AiProgress
  learning: AiSessionLearning
}

// --- Practice after the lesson ---

/** `means`: when this answer is the right one. */
export type AiPracticeOption = LearningOption & { means: string }

export type AiPracticeItem = {
  /** The lesson the question comes from. */
  lesson: { slug: string; title: string }
  id: string
  /** What is asked about `text`. */
  question: string
  text: string
  /** Help for the first questions; null once the student works alone. */
  hint: string | null
  options: AiPracticeOption[]
  /** null: never answered. */
  lastCorrect: boolean | null
}

/** A lesson's practice, or a level's mix of finished lessons. Never says which option is right. */
export type AiPracticeSet = {
  /** What to remember at the end; null for a mix. */
  bigIdea: string | null
  items: AiPracticeItem[]
}

export type AiPracticeResult = { correct: boolean; correctOptionId: string; why: string }
