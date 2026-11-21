# Our Summer: Brainstorming

_Captured 2026-11-21. Early idea stage, not yet a spec._

## Summary

An ed-tech platform where students learn technology by setting up simulated IoT devices to solve real problems, such as a smart home or a smart city. Each lesson is told as a story, so what students learn comes from narrative and real cases instead of memorising isolated facts.

## Domain

Ed-tech.

## Target users

Students in three age ranges:

| Segment     | Notes                                       |
| ----------- | ------------------------------------------- |
| Primary     | Youngest learners; needs the simplest entry |
| Secondary   | Middle range                                |
| High school | Oldest learners; can go deepest             |

## Pain point

- Students learn technology in a less supportive environment: far from tech hubs, in small towns, with few local mentors, labs or hardware.
- They **do** have internet access, so an online platform can reach them.
- Technology changes fast, and these students risk falling behind.

## Proposed features

- **IoT device simulation:** virtual sensors, actuators and controllers, so no physical hardware is needed.
- **Guided setup process:** students go through the real steps of configuring and connecting devices.
- **Real-world problem solving:** each activity ends with a working solution to a real issue, for example:
  - Smart home
  - Smart city
- **Story-driven learning:** each scenario is told as a story, with a character, a problem and a resolution that the student's setup brings about.

## Objectives

- **Build knowledge through stories and real cases.** A narrative gives each concept a context, which helps students remember it.
- **Improve memory and retention.** Students learn by doing and by following a story instead of reading.
- **Counter "brain rot".** Offer young people an active, meaningful alternative to passive, short-form content.

## MVP decisions

_Decided 2026-11-21._

### 1. Target age: secondary first

- Goal: students understand how things work at a basic level and can catch up quickly.
- Primary and high school come later.

### 2. First scenarios

| Order | Scenario | Setting | Problem to solve |
| ----- | -------- | ------- | ---------------- |
| 1st | Heating system | One of the coldest places in the world: Siberia, Russia (for example Oymyakon or Yakutsk) | Keep a home warm and safe in extreme cold |
| 2nd | Watering and nourishing system for cabbage | Rural Vietnam, during the Tet holiday | Keep the cabbage crop watered and fed while the family is away or busy for Tet |

### 3. How students set up devices

- Drag, drop and connect devices. No code.
- Writing code is saved for a later high-school track.

### Design reference

- Reference: <https://designed-to-scale.vercel.app/#/sharding/1>
- What we take from it: the **theme** and the **component patterns** only. We'll customize both later.
- What's different: the IoT devices in the simulation will be **3D**.

## Open questions (later)

These can wait until the first scenario is playable:

- What does a single story or lesson look like, and how long does it take?
- How is progress measured and shown to students (and to parents or teachers)?
- Is it used alone, in classrooms, or both? Is there a teacher or parent role?
- Which languages and regions come first? Does it need to work on low bandwidth or low-end devices?
