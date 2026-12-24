# Pick Your Love Lines — Design Document

**Status:** Implemented design (originally the Phase 1 draft). The design below is implemented in this repository: 8 chapters of keyed story data, the Godot 4 game (`scripts/`, `scenes/`, `story/`), original clean-silhouette art and synthesized audio, automated tests, CI, and the test-mode rewarded-ad flow. Release-owner actions and open blockers are tracked in `docs/release-checklist.md`; store/release docs are in `docs/store-listing.md`, `docs/privacy-policy.md`, and `docs/signing-guide.md`.  
**Engine and platform:** Godot 4.3-stable, Android, portrait 1080×1920 with safe-area-aware UI, offline-first play, JSON-driven story content, GitHub Actions-only builds and tests.  
**Audience and rating target:** Teen-rated (13+/PG-13 equivalent), international.  
**Package ID:** Pending user confirmation. Working placeholder is `com.example.pickyourlovelines`; the final Android package ID must end in `.pickyourlovelines`.

## 1. Vision

**Pick Your Love Lines** is a glamorous, offline-first romantic mystery visual novel for a Teen-rated international audience. At a charity masquerade gala in the historic Arden Theatre, players create their own protagonist, pursue three possible love interests, and investigate the theft of an unpublished final script. Every dialogue choice shapes romance, trust, and the clues available to the player, who connects evidence on a board to earn one of several endings. The complete story is playable without ads; rewarded ads only offer optional bonus scenes and outfits.

## 2. Design Pillars

1. **Lines that matter:** Dialogue choices express who the protagonist is, not just which answer is "correct." Romance and trust respond to honesty, curiosity, and respect.
2. **Clues you can connect:** Players collect concrete clues and actively build deductions instead of waiting for the story to explain the mystery.
3. **Romance with respect:** Consent, boundaries, and emotional safety are baseline expectations. Jealousy, pressure, or manipulation are never framed as ideal romance.
4. **Glamour with clarity:** Deep burgundy, black, and gold create a theatrical identity, while readable typography and uncluttered UI keep play comfortable on a phone.
5. **Fair for everyone:** The story is offline-friendly, accessible, translation-ready, and never gated by ads, timers, or payments.

## 3. Audience, Rating, and Content Boundaries

- **Target audience:** Players aged 13 and up worldwide. The tone is romantic, witty, and suspenseful rather than explicit or grim.
- **Content boundaries:** Flirting, kissing, mild peril, and non-graphic depictions of theft are permitted. Explicit sexual content, graphic violence, self-harm instruction, glamorized substance use, gambling, and loot boxes are excluded. Any rating questionnaire is answered conservatively to maintain a Teen rating.
- **Inclusive romance:** All three love interests are available regardless of protagonist pronouns, skin tone, or presentation. The story does not assume a specific gender or body for the player character.
- **International writing:** Prose avoids region-specific slang, idioms, and cultural assumptions so it reads naturally across English-speaking markets and translates cleanly.

## 4. Core Loop

1. **Read and react:** The player follows a scene and chooses a dialogue line, action, or observation.
2. **See consequences:** The story acknowledges the choice through dialogue, a Romance or Trust adjustment, a clue, or a collectible Love Line.
3. **Review and deduce:** At deduction beats, the player opens the Evidence Board and connects clues to answer key questions. Clues can be reviewed in the Case File at any time.
4. **Progress and express:** Players unlock outfits, relationship scenes, and the next chapter. Autosave preserves progress automatically.
5. **Finish and revisit:** The chapter ends with an outcome, and the player moves along the Chapter Map. After completion, chapters can be replayed to explore other lines, endings, and collections.

## 5. Features

### 5.1 Character Creator

- The player chooses a name, pronouns (she/her, he/him, or they/them), skin tone, face and eye shape, eye color, hairstyle, hair color, and a starting accessory.
- The protagonist appears as a layered 2D paper-doll portrait in dialogue and outfit screens. No 3D character models are planned.
- All options are available to every player; no option is gender-locked.
- The character can be edited later from Settings. Name and pronoun references in prose use authored translation keys and full sentence variants, never string fragments assembled in code.

### 5.2 Outfits

- Outfits are layered 2D cosmetics shown on the protagonist portrait. They are unlocked through chapter progress, story choices, and collection milestones.
- Outfits never change Romance, Trust, clue access, or ending eligibility. Scenes may acknowledge an outfit with a short optional flavor line.
- Bonus outfits may be unlocked through optional rewarded ads only, clearly labeled before the player chooses to watch. The full outfit roster and art costs are defined in the Phase 1 asset and credits plan.

### 5.3 Romance and Trust Meters

- Each love interest has two separate 0–100 meters: **Romance** (attraction and emotional warmth) and **Trust** (honesty, reliability, and safety).
- Choices can raise one meter while lowering the other, creating meaningful tradeoffs without a single "best" path. No meter can fall into an unrecoverable fail state.
- Meters are shown on the Relationships screen as readable bars with plain-language labels, not during every dialogue line. Settings include an option to show change feedback after choices.
- Endings consider both meters and evidence flags. Players can reach a complete ending with any love interest without maximizing every meter.

### 5.4 Clue Collection

- Clues are stored in a Case File grouped by chapter, with a title, short summary, and source note.
- **Critical clues** are always obtained through guaranteed story beats or alternate non-timed choices. **Optional clues** add context, flavor, and alternate dialogue, but never block progress.
- Clues have stable IDs shared with the clue/ending consistency matrix so every required deduction can be verified.
- No clue required for the story or a choice-earned ending is ever unlocked through ads.

### 5.5 Evidence Board

- At deduction beats, the Evidence Board presents two or three questions. The player places clues into slots or links clue pairs to form a **deduction card**.
- Correct deductions unlock confrontations, dialogue options, and ending context. Incorrect attempts are free and can be retried immediately; there is no fail state.
- A list-based "Select clues" mode mirrors drag-and-drop exactly for players who prefer not to drag. An unlimited free hint highlights the chapter where a relevant clue was found.
- Critical deductions always rely only on guaranteed clues. Optional deductions reward thorough investigators with richer scenes and Love Lines.

### 5.6 Optional Timed Choices

- Timed choices are **off by default** and can be enabled in Settings. The default timer is generous, with an extended-time option.
- Timers pause when the app is backgrounded or any menu or overlay is open. A timeout selects a safe, clearly indicated default response.
- Timed choices only affect flavor lines, small meter adjustments, or optional clues. They never gate chapters, critical clues, required deductions, Love Lines from the main story, or endings.
- Timed choices can be switched off at any time. Ads never appear during a timed choice or anywhere mid-dialogue.

### 5.7 Autosave and Resume

- Progress is saved automatically after each choice, at scene and chapter boundaries, after board deductions, and when the app is backgrounded. No manual save is required.
- The title screen offers **Continue** to resume the current run at the last saved line.
- Save data is local to the device and works offline. Accounts and cloud sync are out of scope for v1.
- A single active run is kept, along with persistent collections (outfits, Love Lines, ending gallery). Starting a new run asks before replacing the active autosave.

### 5.8 Chapter Map

The story spans eight chapters. Chapter titles are proposed and will be confirmed with the Phase 1 outline.

| Chapter | Title | Primary focus |
| --- | --- | --- |
| 1 | The Invitation | Protagonist creation, arrival at the Arden Theatre gala, meeting the three love interests, and the inciting theft. |
| 2 | First Impressions | First investigation, clue tutorial, first outfit unlock, and early Romance/Trust choices. |
| 3 | Between the Lines | Evidence Board tutorial, introduction of optional timed choices, and the first major contradiction. |
| 4 | The Missing Act | Midpoint reversal, conflicting alibis, and the first full deduction with story consequences. |
| 5 | Masquerade | Masked gala centerpiece, signature outfit scene, and a major romance beat. |
| 6 | Off Script | Confronting a suspect, a difficult Trust choice, and a two-clue deduction. |
| 7 | The Last Encore | Final Evidence Board sequence, confrontation, and relationship resolution. |
| 8 | Curtain Call | Ending and epilogue determined by deductions and relationships; ending gallery and replay are highlighted. |

- The map shows each chapter's completion state, current position, clue progress, and replay availability.
- Later chapters unlock sequentially. Completed chapters can be replayed from the map as described below.

### 5.9 Replay

- After a chapter is completed, it can be replayed from the Chapter Map using the snapshot saved when that chapter was first reached.
- Replay choices do not erase the furthest chapter reached or persistent unlocks. Newly discovered endings and Love Lines are added to the collections.
- **New Run** resets story state and meters while keeping earned outfits, Love Lines, and the ending gallery.
- Replay exists to explore different Love Lines and outcomes, not to farm ads or currency.

### 5.10 Love Lines

- **Love Lines** is the game's signature collection: at key authored beats, the player's chosen dialogue unlocks a short, fully written quote tied to a love interest, chapter, and choice.
- Each Love Line appears as a burgundy-and-gold card in a gallery organized by character and chapter. Players can mark favorites and reread collected cards.
- Main-story Love Lines are earned through normal play and never require ads. Bonus-scene Love Lines may be earned by playing optional rewarded-ad bonus scenes, but they are never required for the story or any ending.
- Every Love Line is a complete keyed string, not a sentence assembled from fragments, so it can be localized cleanly.

### 5.11 Settings

- **Audio:** Music and sound-effect volume.
- **Reading:** Text speed, auto-advance toggle, and text size.
- **Gameplay:** Optional timed choices on/off, timer length, and choice-feedback visibility.
- **Accessibility:** Reduced motion, high contrast, and haptics on/off.
- **Language:** Language selector, with English available at launch.
- **Profile:** Edit the protagonist's name, pronouns, and appearance.
- **Data and privacy:** Reset progress with confirmation, ad privacy/consent options where required, credits, and licenses.

### 5.12 Rewarded-Ads-Only Monetization

Rewarded ads are the only monetization in v1. There are no interstitial, banner, native, or forced ads; no in-app purchases, subscriptions, loot boxes, or paid currency.

**Non-negotiable rules:**

- **The story is finishable without ads.** Every chapter, critical clue, required deduction, and choice-earned ending is reachable with zero ads. All story endings are reachable without ads.
- **Rewarded ads unlock bonus scenes and bonus outfits only.** They never unlock required clues, meter boosts, timer retries, chapters, or endings, and they never directly unlock Love Lines.
- **No ads appear mid-dialogue.** Ads are never shown during dialogue, timed choices, deductions, or scene transitions. Entry points live only in clearly labeled menus and collection screens.
- **Player-initiated only:** An ad starts only after the player taps a clearly labeled optional bonus item and confirms. Declining or dismissing has no penalty and no repeated nagging.
- **Reward on completion only:** The bonus unlocks only after the ad SDK confirms completion. Canceling, failing to load, or playing offline leaves the item visibly optional and locked without penalty.
- **Offline behavior:** Offline play is fully supported. Ad entry points explain that a connection is needed, and no ad request is made unless the player taps an entry point.
- **Test IDs only:** AdMob test IDs are used in development and CI until the user explicitly approves production IDs and privacy/consent configuration. Ad content is configured for a Teen-appropriate audience.

### 5.13 Art and Audio Direction

**Visual direction**

- **Palette:** Deep burgundy, black, and warm gold. Burgundy anchors velvet upholstery, curtains, and selection states; black provides grounded shadows and readable panels; gold is reserved for accents, borders, clue pins, and key highlights. Body text sits on dark translucent panels with strong contrast.
- **Aesthetic:** Art-deco theatre glamour with painterly 2D character portraits, clean silhouettes, gold linework, and theatrical lighting. The mood is romantic and mysterious, never cluttered or gritty.
- **Layout:** Portrait 1080×1920 base. Dialogue, choice buttons, Case File, and Evidence Board respect Android cutouts and safe areas. Touch targets are large enough for one-handed play.
- **Placeholder policy:** Before final approval, temporary or greybox assets are explicitly labeled as placeholders in asset metadata, file names where practical, and `CREDITS.md`. Placeholders are never described, marketed, or shipped as final. Every final asset is original or commercially licensed, with source and license recorded in `CREDITS.md`.

**Audio direction**

- Instrumental loops in three mood families: warm strings and piano for romance, light plucked jazz for investigation, and a low pulse for suspense, plus gala ambience.
- Clear, soft UI and feedback sounds for clue discovery, board links, and outfit changes. No voiced dialogue is planned for v1; any meaningful non-speech audio cue also has a visual or captioned equivalent.
- Music and effects have separate sliders, respect the device's audio focus, and are never the only way to receive a clue or solve a deduction.

### 5.14 Localization

- English is the source locale. All story prose lives in JSON under `story/` with stable IDs and translation keys; no prose is hardcoded in scripts.
- UI strings are equally keyed. Text is always stored as complete messages with named placeholders, never concatenated from fragments. Pronoun and name references use authored sentence variants.
- Layouts allow at least 30–40% text expansion, avoid baked-in text in images, and use fonts that cover the launch locale's diacritics. Dates and numbers use locale-aware formatting.
- The launch language is English. Additional locales are added through translation files without code changes, followed by localization QA before release.

### 5.15 Accessibility

- Adjustable text size, high-contrast panels, and a reduced-motion setting that disables shakes and nonessential transitions.
- Timed choices are off by default, pausable, and never required for critical clues or endings.
- The Evidence Board has a list-based selection mode with the same outcomes as drag-and-drop.
- Clues, meters, feedback, and selections never rely on color or audio alone; icons and text labels carry the same information.
- Minimum 48dp touch targets, safe-area margins, clear focus states, and readable labels on primary controls; captions or visual equivalents accompany meaningful audio cues.

## 6. Technical and Content Baseline

- **Engine:** Godot 4.x, with one exact stable version pinned in `project.godot` and future GitHub Actions workflows at Phase 2.
- **Content:** Story chapters, choices, clues, deductions, endings, and Love Lines are JSON data with stable IDs, enabling automated consistency checks.
- **Verification:** Local checks are lightweight file and JSON validations only. Full builds, exports, and automated tests run in GitHub Actions; no local builds, exports, or emulators are used.
- **Package ID:** Final Android package ID must end in `.pickyourlovelines`. The placeholder `com.example.pickyourlovelines` must be replaced with the confirmed ID before release.

## 7. Four-Phase Roadmap and Approval Gates

> **Implementation update (2026-12-25):** This roadmap is retained as the original plan of record. All four phases have since been implemented together in this workspace to resolve the Final QA defects: the Godot 4 project, full 8-chapter story and auxiliary data, original art/audio, core gameplay systems, automated Node and GDScript test suites, CI, the debug APK workflow, and the Phase 4 release/privacy/signing docs. The Phase 1/2 approval gates were superseded by the task to complete the game; the remaining release-owner gates are listed in `docs/release-checklist.md` (final package ID, live-ads decision, store graphics, release signing, and Play Console submission).

No later phase begins automatically. Each phase ends with a written summary and an explicit user approval gate, and Phases 2–4 receive detailed task plans only after the preceding phase is approved.

| Phase | Scope | Exit gate |
| --- | --- | --- |
| **Phase 1 — Design foundations** | Repository audit, this design document, 8-chapter outline, story JSON schema, clue/ending consistency matrix, asset/credits plan, and lightweight CI file/JSON check. No game build is produced. | User approves the Phase 1 outputs, confirms the final package ID prefix ending in `.pickyourlovelines`, and confirms Godot 4.x. |
| **Phase 2 — Playable vertical slice** | Godot project scaffold, story runner, character creator and outfit prototype, one-chapter playable slice with meters, Case File, one Evidence Board, autosave, optional timed choices, clearly labeled placeholder art/audio, and GitHub Actions build and test workflow. | User reviews the CI-built slice and Phase 2 report, then explicitly approves moving on or requests revisions. |
| **Phase 3 — Content complete** | All eight chapters, clues and endings wired to the consistency matrix, full Evidence Board deductions, outfits, Love Lines gallery, Chapter Map, replay, settings, accessibility, localization-ready text, final art/audio integrated with `CREDITS.md`, and rewarded-ad entry points using test IDs only. | User approves the content-complete CI build and explicitly approves any production ad IDs and privacy configuration, or chooses to keep test IDs only. |
| **Phase 4 — Release candidate and launch** | Polish and performance work, accessibility and device QA through CI, localization checks, store listing and screenshots using final assets only, confirmed package ID, privacy/consent and signing checks, production configuration only if separately approved, and staged rollout. | User gives an explicit written go/no-go for store submission and launch. |

## 8. Decisions Needed From User

> **Status update:** The engine decision is implemented as Godot 4.3-stable, and the story/content plan is implemented as specified below and in `docs/release-checklist.md` Section B. The final package ID is still pending; other release-owner decisions (live ads vs. test mode, legal/credit names, store graphics, signing secrets) are listed in `docs/release-checklist.md` Section A.

1. **Package ID:** Confirm the final Android package ID ending in `.pickyourlovelines` (or confirm the prefix to use before that suffix; `com.example.pickyourlovelines` is only a placeholder).
2. **Engine:** Implemented: Godot 4.3-stable (pinned in `project.godot` and the workflows).
3. **Content and asset sign-off:** The clean-silhouette art and synthesized audio are implemented as final original project work; see `CREDITS.md` and `docs/release-checklist.md` (A8, A9).
