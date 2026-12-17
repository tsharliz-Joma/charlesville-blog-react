---
title: Game Design Document — Structure & Template
date: 2026-02-24T13:22:00.000+09:00
type: Game Design Document
status: Self-study
featured: true
order: 1
summary: A breakdown of what a professional GDD has to do for a team, turned into a six-part structure I can reuse as the template for my own projects.
cover: /images/uploads/GDD.png
coverAlt: Game Design Document title graphic
role: Research & documentation
team: Solo
tools:
  - Research
  - Markdown
goal: >-
  Understand what a Game Design Document is actually *for* on a production
  team, beyond "a big description of the game", and turn that into a
  structure I can reuse.
contribution:
  - Defined the jobs a GDD must do for a team; align vision, reduce ambiguity, define scope, guide implementation and preserve design intent
  - Structured a six-part template, from Vision & Design Pillars through to Technical Considerations
  - Added production considerations to every section; what makes it actionable and where risk hides
  - Wrote weak-vs-strong examples showing how vague intent becomes implementable rules
gallery:
  - image: /images/uploads/GDD.png
    caption: GDD overview graphic
    alt: Game Design Document title graphic
relatedPosts:
  - gdd
---

### Why it matters for production

A GDD is where scope gets decided. It should state explicitly what **is** in
the game and what **is not**. Scope creep destroys indie teams.

It also turns feelings into rules that can be built and tested:

- *Weak:* "The combat should feel intense."
- *Strong:* "Enemies attack every 2–4 seconds. Player has a 0.3 sec dodge window. Camera FOV increases 5° during combat."

### The six-part structure

1. **Vision & Design Pillars:** title, genre, platforms, audience, USP, elevator pitch, 3–5 pillars
2. **Core Gameplay Loop:** primary and secondary loops, rewards, progression hooks, a loop diagram
3. **Systems Design:** player, world and economy systems, each with inputs, rules, outputs, feedback and edge cases
4. **World, Narrative & Level Structure:** level flow, difficulty curve, spatial metrics, narrative support
5. **Aesthetic & Experience Design:** art direction, UX/UI, audio
6. **Technical Considerations:** performance targets, platform constraints, engine, save/load, networking

For a prototype, compress world depth, narrative detail and visual polish.
Keep technical considerations, because unrealistic targets are a production risk.
