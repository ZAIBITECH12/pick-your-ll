# Pick Your Love Lines — Story JSON Schema Guide

**Status:** Phase 1 draft for approval.  
**Schema:** `schema/story.schema.json` (JSON Schema Draft 2020-12).  
**Sample:** `story/sample-chapter.json` — a minimal valid one-chapter story document containing localization keys only.  
**Companion spec:** `docs/love-lines.md` defines the Sweet / Bold / Mysterious rules, stat baselines, callbacks, and result card.

## 1. Purpose and Scope

The schema defines one translation-key-only **Story Document** shape for characters, clues, chapters, nodes, choices, Love Lines, effects, memory flags, callbacks, and localization key references. A Story Document contains one or more chapters; the same root schema validates the full eight-chapter story and the one-chapter sample.

- **No hardcoded prose:** every player-facing field is a localization key. The schema contains no raw `text`, `label`, `title`, or `prompt` prose field, and every object sets `additionalProperties: false`, so stray prose is rejected.
- **Data-driven effects:** Romance/Trust deltas, clue grants, and memory flags are written explicitly in `effects`; the engine adds no hidden stat changes for typed choices.
- **Stable IDs:** characters, clues, chapters, nodes, choices, endings, and flags use stable IDs shared with the outline and the clue/ending consistency matrix. IDs are never reused for a different meaning.

**Out of scope for schema v1.0:** Evidence Board puzzle layouts, ending-unlock tables, outfits, optional-timer settings, rewarded-ad/bonus metadata, and audio/art references. Those live in separate data files or the consistency matrix and cross-reference story IDs. End nodes record `endingId` or `nextChapterId` so narrative endings and chapter cliffhangers still connect cleanly.

## 2. Files and Localization Catalog Shape

| File | Role |
| --- | --- |
| `schema/story.schema.json` | Root schema for a Story Document, plus reusable `$defs` for locale catalogs. |
| `story/sample-chapter.json` | Minimal valid Story Document with one sample chapter (`ch_sample`), one character (`chr_wren`), one optional clue (`clue_sample`), three Love Line choices, a memory-flag callback branch, and an end node. |
| `story/locales/<locale>.json` (separate) | Locale catalog holding the actual localized strings, never embedded in chapter data. Shape: `{ "locale": "en", "messages": { "<localizationKey>": "<localized text>" } }`, described by `#/$defs/localizationCatalog`. |

Localized messages are complete strings. Named placeholders such as `{name}` may appear **inside the localized value only**; keys never contain prose, and code never concatenates translated fragments. `story/sample-chapter.json` intentionally includes no localized prose at all—only keys, IDs, enum values, and format metadata.

## 3. Root Story Document

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `schemaVersion` | string | Yes | Must be `"1.0.0"`. |
| `storyId` | ID | Yes | Stable story identifier, for example `pick-your-love-lines`. |
| `defaultLocale` | locale tag | Yes | Source locale, for example `en`. |
| `startChapterId` | ID | Yes | Must reference an entry in `chapters`. |
| `characters` | array of Character | Yes | At least 1. |
| `clues` | array of Clue | Yes | At least 1. |
| `chapters` | array of Chapter | Yes | At least 1. |

All objects in the schema reject unknown properties. `/` is not allowed in IDs; use `.`, `_`, or `-` as separators.

## 4. Entity Reference

### 4.1 Character

An adult cast member. The protagonist is built in and is not listed in `characters`; `speakerId: "protagonist"` is reserved for the player character, and omitting `speakerId` on a dialogue node means narration.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | ID | Yes | For example `chr_wren`. |
| `nameKey` | localization key | Yes | Display name. |
| `roleKey` | localization key | Yes | Short role label. |
| `bioKey` | localization key | No | Optional longer profile text. |
| `routeType` | `"romance"` or `"platonic"` | Yes | Controls which meters exist. |
| `startingMeters` | object | Yes | `trust` (0–100) is required. `romance` (0–100) is required for `romance` and forbidden for `platonic`. |

Meter baseline for this game: Wren, Theo, and Dahlia are `romance` with starting Romance 20 / Trust 30; Milo is `platonic` with starting Trust 30 and no Romance meter.

### 4.2 Clue

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | ID | Yes | Stable clue ID, for example `C01` in canon or `clue_sample` in the sample. |
| `chapterId` | ID | Yes | Chapter where the clue is introduced. |
| `kind` | `"critical"` or `"optional"` | Yes | Critical clues are guaranteed on the non-timed main path or through alternate non-timed choices. Optional clues are required only for the golden ending `E6`. |
| `titleKey` | localization key | Yes | Case File card title. |
| `summaryKey` | localization key | Yes | Complete card summary. |
| `sourceKey` | localization key | No | Optional source note shown on the card. |

### 4.3 Chapter

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | ID | Yes | For example `ch01` in canon. |
| `order` | integer 1–99 | Yes | Display order in the Chapter Map; orders are unique. |
| `titleKey` | localization key | Yes | Chapter title. |
| `summaryKey` | localization key | Yes | Chapter summary. |
| `entryNodeId` | ID | Yes | Must match a node in this chapter's `nodes`. |
| `nodes` | array of Node | Yes | At least 1 node; node IDs are unique across the story. |

### 4.4 Nodes

A node is exactly one of four types, distinguished by `type`.

| Type | Purpose | Required fields | Optional fields / routing |
| --- | --- | --- | --- |
| `dialogue` | One localized narration or spoken line, with optional state effects. | `id`, `type`, `textKey`, `nextNodeId` | `speakerId`, `effects`. Routes to `nextNodeId`. |
| `choice` | Presents 2–6 choices, each with its own `nextNodeId`. | `id`, `type`, `choices` | `promptKey`. No node-level `nextNodeId`; every choice routes. |
| `branch` | Tests callbacks/conditions and routes to the first matching case. | `id`, `type`, `branches`, `defaultNextNodeId` | Each branch case has `when` (array of 1+ conditions, ANDed) and `nextNodeId`. Cases are evaluated in order; `defaultNextNodeId` is the fallback. |
| `end` | Terminal node for a chapter cliffhanger or story ending. | `id`, `type`, and exactly one of `endingId` or `nextChapterId` | `endingId` records a story ending such as `E1`–`E6`; `nextChapterId` continues to the next chapter's entry. |

A `dialogue` node may carry automatic `effects` (for example, granting a clue after an examination). A `choice` node has no `effects` of its own; effects belong to each choice.

### 4.5 Choices and Love Lines

Each entry in a choice node's `choices` array is a Choice. Choice IDs are unique across the story.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | ID | Yes | Stable choice ID. |
| `textKey` | localization key | Yes | Complete spoken line shown as the choice label. For a typed choice, this is also the collectible Love Line quote. |
| `lineType` | `"sweet"`, `"bold"`, or `"mysterious"` | No | Presence marks a Love Line. Omit for neutral or investigative choices. |
| `effects` | Effects | No | Explicit state changes applied when the choice is selected. |
| `conditions` | array of Condition (1+) | No | Choice is offered only when every condition matches. |
| `nextNodeId` | ID | Yes | Node to continue to after effects resolve. |

Selecting a choice with `lineType` always adds +1 to that type's Love Style count at runtime. The Romance/Trust baselines, clue affinity, flag conventions, callback rules, and result-card rules are defined in `docs/love-lines.md`.

### 4.6 Effects

`effects` is an object with at least one of the following fields:

| Field | Type | Notes |
| --- | --- | --- |
| `stats` | array of Stat Change (1+) | Each entry has `characterId`, plus at least one of `romance` or `trust` as an integer from −20 to 20. Deltas are explicit and clamped to 0–100 at runtime. |
| `addClueIds` | array of unique IDs (1+) | Clues granted when the node is entered or the choice is selected. Duplicate ownership is a no-op. |
| `setMemoryFlags` | array of unique memory flag IDs (1+) | Flags set to `true`; idempotent. Pattern: `^flag(?:\.[a-z0-9_]+)+$`, for example `flag.sample.reassured_wren`. |

### 4.7 Conditions

Conditions are used in branch `when` arrays and choice `conditions`. All conditions in an array must match (logical AND).

| `type` | Required fields | Meaning |
| --- | --- | --- |
| `hasClue` | `clueId` | True if the run owns that clue. |
| `memoryFlag` | `flag`, optional `equals` (default `true`) | True if the flag currently has the given boolean value. |
| `stat` | `characterId`, `stat` (`romance` or `trust`), `op` (`gte`, `lte`, `gt`, `lt`, `eq`), `value` (0–100) | Compares a character's meter with `value`. |

### 4.8 Localization Keys

- **Pattern:** `^[a-z][a-z0-9]*(?:[._-][a-z0-9]+)+$`, 3–160 characters. Keys are lowercase, dotted or separated, and namespaced by entity (for example `chapter.sample.title`, `node.sample.n01.text`, `choice.sample.n03.sweet`, `clue.sample.summary`, `character.wren.name`).
- **Fields using keys:** character `nameKey`, `roleKey`, `bioKey`; clue `titleKey`, `summaryKey`, `sourceKey`; chapter `titleKey`, `summaryKey`; dialogue `textKey`; choice node `promptKey`; choice `textKey`.
- **No prose fields:** every player-facing field is a key reference, and unknown fields are rejected. This is how the schema guarantees no hardcoded prose is required.
- **Catalog definition:** `#/$defs/localizationCatalog` defines `{ "locale": <locale tag>, "messages": { <localizationKey>: <non-empty string> } }`. Locale catalogs live separately from chapter files; every key referenced by story data must exist in the source-locale catalog.

## 5. Semantic Rules for the Lightweight CI Check

JSON Schema enforces structure and field-level patterns. The lightweight CI check (or a future validator) must additionally enforce these cross-reference and product rules:

1. **Unique IDs:** characters, clues, chapters, chapter `order` values, node IDs across the whole story, and choice IDs are unique. Endings introduced by `endingId` are unique where required by the ending matrix.
2. **Resolvable references:** `startChapterId`, `entryNodeId`, every `nextNodeId`, `defaultNextNodeId`, branch target, `nextChapterId`, `speakerId` (character ID or reserved `protagonist`), `chapterId` on clues, every `addClueIds` entry, every `stat.characterId`, and every `hasClue` target must exist.
3. **Meter compatibility:** a `stat` condition or `effects.stats` entry never targets `romance` for a `platonic` character. `effects.stats` targets only defined characters.
4. **Graph integrity:** every chapter's entry node exists in that chapter; every node except `end` has a forward route; every branch has a default; every choice has a target; every chapter has at least one reachable `end` node; the final chapter reaches an `endingId`; chapter cliffhanger `end` nodes use `nextChapterId`; no unreachable or orphaned nodes remain.
5. **Canon consistency:** the production story contains chapters `ch01`–`ch08` with orders 1–8, characters `chr_wren`, `chr_theo`, `chr_dahlia`, and `chr_milo`, clues `C01`–`C18`, deductions `D1`–`D4`, and endings `E1`–`E6` mapped in the consistency matrix. The sample uses sample-scoped IDs (`ch_sample`, `clue_sample`, `flag.sample.*`) and is not part of the canon story.
6. **Love Lines fairness:** typed choices carry romance/trust deltas matching the `docs/love-lines.md` baseline or a documented small modifier; critical clues and required deductions are guaranteed on the non-timed main path or through alternate non-timed choices, never through only one `lineType` or an optional timed reaction; optional clues are the only clues allowed to depend on optional exploration.
7. **No ad or timer gating:** no story node, choice, clue, memory flag, or ending is gated by a rewarded ad; ads never appear in the dialogue flow. Timed quick reactions (outside schema v1.0) never gate required story state or Love Style counts.
8. **Localization completeness:** every localization key referenced in `characters`, `clues`, and `chapters` exists in the source locale catalog; every catalog message is a complete non-empty string; named placeholders match their usages; no localized value is built by concatenating story fragments in code. Unused catalog keys are reported.
9. **Type consistency:** `lineType` is present only on choice objects, `endingId`/`nextChapterId` only on `end` nodes, and `speakerId` only on dialogue nodes.

## 6. `story/sample-chapter.json` Walkthrough

The sample is a single-chapter Story Document with zero prose values:

- **Root:** `schemaVersion` `1.0.0`, `storyId` `pick-your-love-lines`, `defaultLocale` `en`, `startChapterId` `ch_sample`.
- **Character:** `chr_wren` (romance route, Romance 20 / Trust 30).
- **Clue:** `clue_sample` (optional, chapter `ch_sample`).
- **Nodes (`ch_sample`):**
  - `sample_n01` — narration dialogue.
  - `sample_n02` — Wren dialogue, routes to the choice.
  - `sample_n03_choice` — three Love Lines: `sample_n03_sweet` (+2 Romance, +4 Trust, sets `flag.sample.reassured_wren`), `sample_n03_bold` (+4 Romance, +1 Trust, sets `flag.sample.challenged_wren`), and `sample_n03_mysterious` (+1 Romance, +3 Trust, grants optional `clue_sample`, sets `flag.sample.noticed_case`).
  - `sample_n04_branch` — tests `flag.sample.reassured_wren`; if true routes to `sample_n05_callback`, otherwise to `sample_n06_default`.
  - `sample_n05_callback` and `sample_n06_default` — two authored callback variants that both route to `sample_end`.
  - `sample_end` — `end` node with `endingId` `sample_end`.

Every string in the sample is an ID, localization key, enum value, schema version, or locale tag. The English wording lives in a locale catalog keyed by those keys.

## 7. Versioning

- `schemaVersion` is `1.0.0`. Breaking changes increment the major version; additive compatible fields may increment the minor version.
- Stable IDs already referenced by the consistency matrix or localization catalogs are never renamed or reused.
- Any new node type, effect field, or condition type must be added to `schema/story.schema.json`, described here, and covered by the lightweight CI checks before story data uses it.
