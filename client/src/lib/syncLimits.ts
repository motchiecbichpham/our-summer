// Limits the save queues share (cases, lab and AI Basics). Pure, so the mobile app shares them.

/** The server takes at most 3600 s in one save; anything above waits for the next. */
export const MAX_SECONDS_PER_SAVE = 3600
