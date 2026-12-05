// The star values shown on the Achievements page. Mirrors STAR_VALUES in server/src/stars/award.ts, which awards
// them: starRules.contract.test.ts checks the two agree (docs/specs/achievements.md, "How to earn stars").
export const STAR_VALUES = {
  firstExperiment: 100,
  firstCase: 150,
  clean: 50,
  faster: 25,
  fasterTimes: 3,
  fasterShare: 0.9,
  /** A "Remember it?" round with every answer right (docs/specs/lab-learning-loop.md, BR-3). */
  recall: 10,
} as const
