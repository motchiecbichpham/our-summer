# New case: brief to fill in

Fill in this form for each new case, then give it to Claude. You don't need to write code, choose IDs or count characters. Claude turns the brief into the case doc (`docs/cases/NNN-<slug>.md`), the seed, the 3D parts and the simulation, and asks you about anything missing.

The two real cases show what a finished case looks like: [001 Hanoi study room](001-hanoi-study-room.md) and [002 Huế night stairs](002-hue-night-stairs.md).

**Rules**
- **Everything must be real**: the place, the problem, the kit and its parts, and the real-world fact. No made-up kits, devices or statistics.
- Write in **English**. French and Vietnamese are optional: add them if you have them, otherwise Claude drafts them for you to check.
- Keep the text plain. Leave a blank line between paragraphs, and don't use bold, lists or emoji.
- Mark anything you aren't sure about with **(?)**.

---

## 1. The kit

The real hardware kit that students build the case with. The story can only use parts that this kit really contains.

| Question | Your answer |
| -------- | ----------- |
| Kit name and maker | *e.g. Starter Kit, Arduino* |
| Link to the official product page | |
| Link to the full parts list, if it's on another page | |
| Is it a kit we already use (Butter Bot, Arduino Starter Kit)? | yes / no |

## 2. The basics

| Field | Your answer | Limit / choices |
| ----- | ----------- | --------------- |
| Title | | up to 80 characters. *e.g. "A light for Grandma's stairs"* |
| Short description (shown on cards) | | 1 or 2 sentences, up to 240 characters |
| Place | | city or region, and country. *e.g. "Huế, Vietnam"* |
| Domain | | pick one: smart home, smart city, smart farm, health, environment |
| Age group | | pick one: primary, secondary, high school |
| Difficulty | | 1 beginner, 2 intermediate, 3 advanced (within that age group) |
| Rough time to finish | | minutes |

## 3. The story

Students read the story in this order. Write it for a student of the age group above.

**Setting**: the place and daily life there, and who lives there. Up to about 150 words.

> 

**Characters**: 1 to 4 people, in the order they appear.

| Name | Role (age, link to the others) | One or two sentences about them |
| ---- | ------------------------------ | ------------------------------- |
| | | |
| | | |

**Problem**: what goes wrong, told as a short scene. Up to about 150 words.

> 

**Stakes**: why it matters if nobody fixes it. Up to about 80 words.

> 

**Real-world fact**: a true fact that links the story to the real world. Up to about 80 words.

> 

| Source for the fact (link) | |
| -------------------------- | - |

## 4. The mission

**Mission**: one or two sentences saying what the student must build and what it does. Up to 300 characters. *e.g. "Make a light that switches on when Grandma presses a button in the dark, stays on long enough for the stairs, then switches off by itself."*

> 

**Rules the build follows**: in plain words, "when X happens, the device does Y". These become the lessons later.

1. 
2. 
3. 

## 5. Devices

The kit parts that the build uses. Only parts listed in the kit from section 1.

| Part (as named in the kit) | How many | What it does in this story (1 sentence, up to 160 characters) |
| -------------------------- | -------- | -------------------------------------------------------------- |
| | | |
| | | |
| | | |

## 6. The finished build

This is what the student builds on the board in the simulation. Claude works out the exact steps, but needs to know what the real build looks like.

| Question | Your answer |
| -------- | ----------- |
| Photo of the real finished build (attach it, or say "not yet") | |
| Link to the kit's own instructions or project page for this build, if there is one | |
| What the parts sit on: a robot body, a breadboard, a base board…? | |
| How the parts join: plug-in modules, wires, screws, cables? | |
| Anything special: a part that must be turned, a cable that goes into a specific port, an order that matters | |

## 7. Translations (optional)

Leave this empty and Claude drafts French and Vietnamese for you to check. If you write them yourself, translate the title, short description, place, story parts, characters, mission and device purposes.

| | French | Vietnamese |
| - | ------ | ---------- |
| Title | | |
| Short description | | |
| … | | |

## 8. Notes and open questions

Anything you're unsure about, other ideas for the story, or questions for the team.

> 

---

## For Claude

Turn this brief into a new case, following `CLAUDE.md` and the two existing cases (`docs/cases/001-hanoi-study-room.md`, `docs/cases/002-hue-night-stairs.md`):

1. Check the kit's real parts list. Flag anything in the brief that the kit doesn't have, or a fact you can't verify, and don't invent anything to fill a gap.
2. Write the case doc in `docs/cases/` with the slug, character counts against the limits in `docs/data-model/case-study.md`, the devices with their slugs and kinds, and the open questions. Wait for approval before seeding.
3. After approval: the seed (safe to run twice), any missing Device Hub parts (with the 3d-object agent), the cover, the kit board and the simulation `start`/`goal`, then FR and VI translations for review. Run `npm test`.
