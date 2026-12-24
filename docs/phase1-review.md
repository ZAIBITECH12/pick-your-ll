# Pick Your Love Lines — Phase 1 Review & Phase 2 Gate

**Date:** 2026-12-24  
**Status (updated 2026-12-25):** Historical Phase 1 review record. The Phase 1 deliverables below were completed and approved by subsequent work, and Phases 2–4 have since been implemented in this repository (Godot 4 project, full 8-chapter story and auxiliary data, original art/audio, core gameplay systems, automated tests, CI, debug APK workflow, and Phase 4 release docs). The original Phase 2 gate text is retained below for history only; it is **superseded**. Current release blockers and owner actions are tracked in `docs/release-checklist.md`.

> ## HISTORICAL PHASE 2 GATE (SUPERSEDED — DO NOT TREAT AS A CURRENT BLOCKER)
> The original review asked for an explicit user OK before Phase 2. That gate has been passed: the game is implemented and the remaining work is release-owner verification and submission as listed in `docs/release-checklist.md` (final package ID pending, remote CI/APK verification, live-ads decision, store graphics, signing, and Play Console submission).

## 1. Phase 1 at a Glance

- **Product:** *Pick Your Love Lines*, a Teen-rated (13+), offline-first romantic mystery visual novel for Android, built with Godot 4.x in portrait 1080×1920 with burgundy/black/gold art direction.
- **Story scope:** 8 chapters of 5–7 minutes each, every chapter ending on a cliffhanger; 4 original adult characters; 3 possible culprits; 6 endings; 18 clues (13 critical, 5 optional); 4 Evidence Board deductions.
- **Systems:** JSON-driven story data with localization keys only; Love Lines (Sweet/Bold/Mysterious) with stat, clue, memory-flag, callback, and result-card rules; optional timed choices off by default; autosave, chapter map, replay, settings, and accessibility requirements.
- **Monetization:** Rewarded ads only, for optional bonus scenes and bonus outfits. The complete story and all six endings are reachable with zero ads, and no ads appear mid-dialogue. AdMob test IDs only until production IDs and consent are separately approved.
- **Repository state at Phase 1 (historical):** Phase 1 documents, schema, sample data, credits register, and lightweight CI only. There was no `project.godot`, no game code, no final art/audio/fonts, and no Godot build or export.
- **Current repository state (2026-12-25):** Fully implemented Godot 4.3 project (`project.godot`, `export_presets.cfg`, `scripts/`, `scenes/`, `story/`, `assets/`, `tools/`, `tests/`, `.github/workflows/ci.yml`, `.github/workflows/android-debug.yml`) with 8 chapters, 137 nodes, 18 clues, 4 deductions, 6 endings, 541 localization keys, 9 backgrounds, 32 NPC portraits, 5 protagonist outfit SVGs, 37 WAV audio files, original clean-silhouette art and synthesized audio registered in `CREDITS.md`, and Phase 4 docs (`docs/privacy-policy.md`, `docs/store-listing.md`, `docs/release-checklist.md`, `docs/signing-guide.md`). Final package ID is still pending user confirmation (`com.example.pickyourlovelines` placeholder).

## 2. Phase 1 Deliverables

| Deliverable | What it records | Status |
| --- | --- | --- |
| `docs/repo-audit.md` | Original empty-repo audit; Godot 4.x recommendation; placeholder package ID and confirmation question | Complete for review |
| `docs/design.md` | Vision, pillars, Teen/international audience, core loop, all gameplay features, art/audio direction, localization, accessibility, four-phase roadmap with approval gates | Complete for review |
| `docs/outline.md` | 8-chapter outline (5–7 minutes each, every chapter ends on a cliffhanger), 3 possible culprits, 6 endings, 18-clue list, 4 deductions, canonical timeline | Complete for review |
| `docs/characters.md` | 4 original adult characters — Wren Okafor (detective), Theo Calloway (charming heir), Dahlia Reyes (sharp journalist), Milo Quintero (loyal best friend) — with secrets, motives, voices, and Romance/Trust triggers | Complete for review |
| `docs/love-lines.md` | Sweet/Bold/Mysterious rules, Romance/Trust/clue/memory-flag effects, callback branches, shareable "Your Love Style" result card | Complete for review |
| `docs/story-schema.md`, `schema/story.schema.json`, `story/sample-chapter.json` | Translation-key-only story JSON Schema 2020-12 for characters, clues, chapters, nodes, choices, effects, conditions, and localization keys, plus a minimal valid one-chapter sample | Complete for review |
| `docs/clue-matrix.md` | Every clue mapped to chapter, culprit path, and all six endings; orphan/contradiction audit; 21-item automated branch/ending test checklist | Complete for review |
| `CREDITS.md`, `docs/art-needs.md` | Asset/license register, placeholder policy, required character expressions, backgrounds, UI, open-license font candidates, music/SFX, clean silhouette fallback plan, and user approvals | Complete for review |
| `.github/workflows/ci.yml` | Lightweight push/PR checks only: Phase 1 doc existence and JSON parse validation for `schema/` and `story/` using Node built-ins | Added; remote run occurs on first push/PR |

No build, export, emulator, SDK-install, or dependency-install commands were run.

## 3. Decisions Made in Phase 1

These are the working decisions in the Phase 1 package. They remain subject to the user's Phase 1 review and the open questions in Section 4.

### Product, engine, and content pipeline

- Target is **Godot 4.x** on Android, portrait 1080×1920, offline-first, with JSON-driven story content.
- Full builds, exports, and automated tests belong in **GitHub Actions only**; local verification is limited to lightweight file/JSON checks. No local builds, exports, or emulators.
- English is the source locale. All story prose and UI text will be complete keyed strings in JSON; no hardcoded prose in scripts and no fragment concatenation.
- The exact stable Godot 4.x version is still to be confirmed and pinned when the project is initialized.

### Story and characters

- Story: At the Arden Theatre's Gold Mask Gala, the only complete manuscript of Celeste Arden's final play, *The Velvet Alibi*, disappears during the 90-second Blackout Waltz at 11:50 PM. The protagonist, an adult playwright-in-residence and guest curator, investigates before the 12:15 AM closing toast, when a secret sale would close the theatre.
- Cast: **Wren Okafor** (32, detective, romance route), **Theo Calloway** (28, charming heir, romance route, false-lead suspect), **Dahlia Reyes** (29, sharp journalist, romance route, false-lead suspect), **Milo Quintero** (28, loyal best friend/stage manager, platonic only, true culprit). All are original adults; Teen-rated boundaries apply.
- **Three possible culprits:** Theo Calloway, Dahlia Reyes, and Milo Quintero. Naming Theo or Dahlia leads to the failure ending `E5`; naming Milo produces a solved run.
- **Six endings:** `E1` The Detective's Vow (Wren romance), `E2` The Heir's Oath (Theo romance), `E3` Above the Fold (Dahlia romance), `E4` All Our Own Lines (platonic/company), `E5` The Wrong Lead (failure), `E6` The Final Encore (golden/true).
- **Clues and deductions:** 18 clues (`C01`–`C18`; 13 critical, 5 optional), `D1`–`D4`. Every solved ending owns all 13 critical clues; `E6` requires all 5 optional clues and all four Trust meters ≥ 60; `E4` is always offered on a solved run.
- **Meter baseline:** 0–100; Wren/Theo/Dahlia start at Romance 20 / Trust 30; Milo starts at Trust 30 with no Romance meter. Romance endings require Romance ≥ 60 and Trust ≥ 50 with the chosen partner.

### Love Lines, fairness, and accessibility

- **Love Lines:** Sweet (+2 Romance, +4 Trust baseline), Bold (+4 Romance, +1 Trust baseline), Mysterious (+1 Romance, +3 Trust baseline; strongest optional-clue affinity). Every typed choice adds +1 to its Love Style count. Stored `effects` are authoritative and explicit; the engine adds no hidden stat changes.
- **Memory and callbacks:** Choices set namespaced boolean memory flags (`flag.<chapter>.<slug>`); later branch nodes test flags, clues, or stats and route to distinct complete localized callback lines with a default fallback.
- **Result card:** After any ending, the "Your Love Style" card uses the run's Sweet/Bold/Mysterious counts to select The Open Heart, The Fearless Flame, The Quiet Observer, or The Triple Threat (top-count tie), plus breakdown, signature line, closest bond, ending badge, and offline footer. It contains no personal data by default and has no ad attached.
- **Timed choices:** Optional and off by default. They never carry `lineType`, never add style points, and never gate critical clues, deductions, or endings.
- **Accessibility:** adjustable text size, high contrast, reduced motion, list-mode Evidence Board, labeled/numeric meters, 48dp touch targets, safe-area layout, no audio- or color-only clues, and audio settings.
- **Ads:** Rewarded ads only. No interstitials, banners, native ads, forced ads, purchases, loot boxes, or subscriptions. Ads unlock optional bonus scenes and bonus outfits only, never clues, deductions, endings, or story progress. No ads mid-dialogue. Offline play is complete. AdMob test IDs only until production IDs and consent are approved.

### Art, audio, assets, and CI

- Visual direction: deep burgundy, black, and warm gold; art-deco theatre glamour; painterly 2D character portraits; portrait 1080×1920.
- Placeholder policy: placeholders are **not final**; every asset requires an entry in `CREDITS.md`, and only original or commercially licensed assets may be marked final.
- Clean silhouette fallback: a reduced original silhouette kit may be used only as a labeled development placeholder, or as the final shipped style if the user explicitly approves it as an emergency fallback. Release builds must contain zero placeholder-flagged assets.
- CI: `.github/workflows/ci.yml` runs on push and pull request and contains only Node-based existence and JSON parse checks. It does not install Godot, run or export the project, use an emulator, or install packages.
- Open questions and approvals are consolidated below.

## 4. Open Questions and Approvals Needed

| # | Topic | Question for the user | Working recommendation / note | Needed by |
| --- | --- | --- | --- | --- |
| **Q1** | **Package ID** | What is the final Android application ID? It must end in `.pickyourlovelines`. Should the prefix be `com.example` (currently only a placeholder), or which studio-owned reverse-domain prefix should replace it? | Working placeholder: `com.example.pickyourlovelines` — not final and not for release. Example final shape: `com.yourstudio.pickyourlovelines`. | Phase 2 project/app configuration; absolutely before any release or store setup |
| **Q2** | **Art style and fallback** | Do you approve the burgundy/black/gold art-deco visual direction and color tokens, the painted 2D character/expression scope (4 characters × 8 expressions), 9 backgrounds, UI/icon kit, and the proposed clean silhouette fallback plan? If full art slips, may the finished silhouette style ship as final, or should release wait? | Recommended: proceed with the proposed art direction; keep silhouettes as labeled placeholders only unless you later approve the finished fallback and its reduced creator scope. Also needed: commissioning vs. licensing budget and whether generative-AI-assisted assets are allowed. | Before any Phase 2 art/UI production or commissioning |
| **Q3** | **Ad consent and production ads** | Do you approve the rewarded-ads-only model and a compliant privacy/consent flow for ads (including teen-appropriate ad content and required consent messaging)? Should Phase 2/3 use AdMob **test IDs only**, with production ad IDs and consent configuration approved separately before any live ads? At minimum, confirm that ads never gate story/endings and never appear mid-dialogue. | Recommended: test IDs only through Phase 2 and Phase 3 development; production IDs, consent management, and privacy disclosures approved separately before any live ad or store release. | Consent approach needed before any ad/SDK integration; production IDs needed only before live ads |
| **Q4** | **Exact Godot version** | Do you confirm Godot 4.x, and is there a preferred exact stable 4.x version to pin? Otherwise the latest stable 4.x release will be chosen and recorded in `project.godot` and the Phase 2 CI build workflow. | Working recommendation: pin one stable Godot 4.x version for both the project and future GitHub Actions builds. | Before Phase 2 project initialization |
| **Q5** | **Title and brand** | Is "Pick Your Love Lines" approved as the final app title and store name? Do you approve the proposed gold-mask/interlocking-lines logo and app-icon direction? | Working title is used consistently across Phase 1 docs. Final title affects wordmark, launcher icon, store listing, and credits. | Before final logo/icon production and store art |
| **Q6** | **Fonts** | Do you approve the open-license font stack — Cormorant Garamond (display), Source Serif 4 (reading), Atkinson Hyperlegible (accessible UI/reading), with Inter and Noto Sans fallbacks — and bundling the SIL OFL 1.1 license texts? | All listed candidates are SIL OFL 1.1; none are downloaded or bundled yet. Confirm whether Noto script families should be added for future locales. | Before fonts are downloaded/bundled in Phase 2+ |
| **Q7** | **Story/system scope** | Do you approve the 8-chapter / 6-ending / 18-clue scope, three romance routes plus Milo as platonic only, the 5–7 minute chapter target, timed choices off by default, and the creator/outfit scope (3 story outfits plus 2 optional rewarded-ad bonus outfits)? | Working scope is recorded in `docs/design.md`, `docs/outline.md`, `docs/characters.md`, `docs/clue-matrix.md`, and `docs/art-needs.md`. Any reduction or expansion should be stated now so Phase 2 planning reflects it. | Before Phase 2 detailed plan is written |
| **Q8** | **Asset sourcing, rights, and credits** | How will art, music, SFX, icons, and fonts be sourced — original commission/in-house or commercial licensing — and what budget and timeline apply? Please confirm whether any generative-AI-assisted assets are permitted, and provide legal credit names plus agreements/invoices/license proofs before assets are marked FINAL. | Recommended: original or clearly licensed assets only; placeholder assets never shipped as final; update `CREDITS.md` before merging each asset. | Before asset production or purchasing |
| **Q9** | **Launch locale and store assets** | Confirm English as the launch language and whether additional locales are planned for launch or post-launch. Do you approve Play Store graphics/screenshots being produced only from final, credited assets? | Recommended: English at launch with translation-ready keys; add locales after launch without code changes; store art only after final assets exist. | Phase 3/4, but useful for font and layout planning now |

### Minimum reply needed to open Phase 2

1. Explicit approval to proceed to Phase 2.
2. **Package ID** decision (final ID ending in `.pickyourlovelines`, or confirmed prefix to use instead of `com.example`).
3. **Art style** direction approval and silhouette-fallback decision (plus any sourcing/budget constraints).
4. **Ad consent** decision (test IDs only until separately approved, and approval of the consent/privacy approach).
5. Exact Godot 4.x version, or approval to pin the latest stable 4.x at initialization.

The remaining items (title, fonts, scope, rights/credits, localization) should be confirmed in the same reply where possible or resolved before the related Phase 2 work begins.

## 5. Phase 2 Approval Gate — How to Approve

> **WAIT FOR USER OK BEFORE PHASE 2.** Phase 1 stops here.

- **Not approval:** silence, a passing CI run, general enthusiasm, or a request for minor wording changes.
- **Approval:** an explicit user message stating **"Approved for Phase 2"** (or clearly equivalent) together with answers to the minimum items above.
- **After approval only:** write the detailed Phase 2 plan, initialize the Godot 4.x project, pin the exact Godot version, set up the project/application configuration, and begin the agreed Phase 2 asset and implementation work.
- **Before approval:** do not initialize `project.godot`, create game code, start art/audio production, add Godot build/export jobs to CI, integrate any ad SDK, or begin Phase 3+ work.

Suggested approval reply:

```text
Phase 2 decision: APPROVED / CHANGES REQUESTED
Package ID: <final ID or prefix to use before .pickyourlovelines>
Godot version: <exact 4.x version, or "latest stable 4.x">
Art style & fallback: <APPROVED / CHANGES / fallback preference>
Ad consent: <test IDs only / production IDs approved, consent approach>
Title & fonts: <APPROVED / CHANGES>
Scope: <APPROVED / CHANGES>
Other notes: <optional>
```

## 6. CI and Local Verification Summary

- **Workflow:** `.github/workflows/ci.yml` runs on every `push` and `pull_request` using `ubuntu-latest`, Node 24, and only GitHub's checkout/setup-node actions plus two Node heredoc scripts.
- **Check 1 — Phase 1 docs exist:** fails if any of `CREDITS.md`, `docs/repo-audit.md`, `docs/design.md`, `docs/outline.md`, `docs/characters.md`, `docs/love-lines.md`, `docs/story-schema.md`, `docs/clue-matrix.md`, `docs/art-needs.md`, or `docs/phase1-review.md` is missing or empty.
- **Check 2 — JSON parse validation:** requires `schema/story.schema.json` and `story/sample-chapter.json`, recursively finds every `.json` file under `schema/` and `story/`, and fails if any file is invalid JSON.
- **Not in CI yet:** full JSON Schema conformance validation, clue/ending matrix automation, Godot import/build, Android export, or emulator tests. Those belong to later phases; the 21-item checklist in `docs/clue-matrix.md` is the backlog for automated branch/ending validation.
- **Local verification:** local equivalents of both CI checks were run with Node and passed; the workflow itself will run remotely on the first push or pull request. No heavy build/export commands were run.
- **Approval state:** **WAITING FOR USER OK.** Phase 2 remains blocked until explicit approval is recorded.
