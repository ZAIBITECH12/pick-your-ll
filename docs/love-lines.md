# Pick Your Love Lines — Love Lines System

**Status:** Phase 1 draft for approval. Author-facing specification; companion to `docs/design.md`, `docs/outline.md`, `docs/characters.md`, `docs/story-schema.md`, and `schema/story.schema.json`.

## 1. What a Love Line Is

A **Love Line** is an untimed spoken dialogue choice at a key relationship beat. Every Love Line carries one of three types—**Sweet**, **Bold**, or **Mysterious**—recorded as `lineType` on the choice in story JSON (`sweet`, `bold`, or `mysterious`).

- The choice's `textKey` resolves to the complete spoken line the protagonist says. That localized line is also the collectible quote shown in the Love Lines gallery and on the result card.
- Choices without a `lineType` are neutral or investigative actions. They do not add to the Love Style profile.
- **Timed quick reactions are not Love Lines.** Enabling optional timers never changes a Love Line, adds style points, or gates a Love Line's effects. Love Lines are always fully readable and untimed.
- Love Lines never require watching an ad. Reward ads only unlock optional bonus scenes or bonus outfits outside the main eight-chapter story and never appear mid-dialogue.

## 2. The Three Line Types and Their Baseline Effects

| Type | Core voice | Baseline Romance | Baseline Trust | Clue effect | Memory effect |
| --- | --- | --- | --- | --- | --- |
| **Sweet** | Warm, empathetic, reassuring, generous: "I see you. You're safe with me." | **+2** | **+4** | No automatic clue. May grant an optional clue when a character confides or trust reveals a detail (`addClueIds`). | Sets comfort and safety flags such as `flag.<chapter>.reassured_<character>`; unlocks warm, confiding callbacks. |
| **Bold** | Direct, confident, flirtatious, decisive: "I'll say it first." | **+4** | **+1** | No automatic clue. May grant an optional clue when a direct challenge forces a fact into the open. Risky variants may add Trust −1 to −3, recorded explicitly in the choice's effects. | Sets public-stand, challenge, and declaration flags such as `flag.<chapter>.challenged_<character>` or `flag.<chapter>.stood_with_<character>`; unlocks charged, direct callbacks. |
| **Mysterious** | Observant, playful, strategic, enigmatic: "I notice what you're not saying." | **+1** | **+3** | Strongest clue affinity. Most optional clue grants (`addClueIds`) come from Mysterious lines, often paired with a noticing flag. | Sets observation and secret-keeping flags such as `flag.<chapter>.noticed_<detail>`; unlocks "you remembered" insights and callback shortcuts. |

### How to Read the Baseline

- The baseline values above are the standard authoring pattern. **The `effects` stored on the choice in JSON are authoritative**: the engine applies exactly those deltas and adds no hidden baseline. A writer who adjusts for scene context records the final values in `effects.stats`.
- Every typed choice also adds **+1 to that type's Love Style count** automatically, even if its `effects` object only contains a clue or flag.
- Clue and memory-flag effects are optional in the schema and may appear on any type. The table describes each type's typical role, not a hard lock.
- Scene-specific modifiers stay small: usually ±2, and never more than ±3 on Trust for a risky Bold read. A single choice never grants more than one typed effect per referenced character.
- All stat changes use the range 0–100 and clamp at 0 and 100. Starting values follow the outline: Wren, Theo, and Dahlia start at Romance 20 / Trust 30; Milo is platonic and starts at Trust 30 with no Romance meter. No Love Line can create an unrecoverable fail state.

### Type-by-Type Notes

- **Sweet** builds Trust faster than Romance. It is the slow-burn style: it opens confessions, quiet loyalty, and protective callbacks. Sweet lines are not doormats; the strongest Sweet lines pair kindness with honesty.
- **Bold** builds Romance faster than Trust. It creates momentum, flirtation, and public commitment. A Bold line can overstep when a character is not ready; when that happens, the Trust cost is written into the choice's `effects` rather than enforced by an invisible rule. Bold never locks a route.
- **Mysterious** builds Trust and investigative momentum while raising Romance slowly. It is the clue-friendly style: noticing a detail, asking the oblique question, or keeping a secret until the right moment. Mysterious can grant optional clues, but **critical clues and required deductions are never available only through one Love Line type**; they remain guaranteed on the non-timed main path or through alternate non-timed choices.

## 3. Resolution Order

When the player selects a Love Line choice, the engine resolves it in this order:

1. **Record the style:** Add 1 to the run's Love Style count for the choice's `lineType` (`sweet`, `bold`, or `mysterious`).
2. **Apply stat deltas:** Apply each entry in `effects.stats` to the referenced character's Romance and/or Trust meter, clamped to 0–100.
3. **Grant clues:** Add each ID in `effects.addClueIds` to the Case File if not already owned. Duplicate grants are no-ops.
4. **Set memory flags:** Set each flag in `effects.setMemoryFlags` to `true`. Flags are idempotent; setting an existing flag changes nothing.
5. **Record the line:** Store the choice ID, node ID, chapter ID, line type, clues granted, and flags set in the active run history for gallery, callbacks, and the result card.
6. **Route forward:** Continue to the choice's `nextNodeId`, where later nodes may branch on the new state.

Effects are applied once per selection. Replaying a chapter from its chapter-start snapshot restores the meters, clues, flags, style counts, and line history that existed when that chapter was first reached, so the replay branch starts cleanly from that point.

## 4. Memory Flags and Later Dialogue Callbacks

Memory flags are namespaced booleans with the pattern `flag.<chapter>.<slug>` (for example `flag.sample.reassured_wren`). They are the story's memory of what the protagonist said or noticed.

- **Set:** through `effects.setMemoryFlags` on a choice or dialogue node.
- **Read:** through `memoryFlag` conditions on branch nodes or choice `conditions` (for example `flag.sample.reassured_wren` is `true`).
- **Persist:** within the active run and its chapter snapshots. They reset on **New Run**. No system clears a flag silently during a run; mutually exclusive beats use distinct flags.
- **Callback:** a `branch` node tests one or more conditions. The first matching branch routes to a dedicated callback node; `defaultNextNodeId` always provides the fallback.

Example from `story/sample-chapter.json`:

- Choosing the Sweet line sets `flag.sample.reassured_wren`.
- The following branch checks that flag. If it is true, the story routes to `sample_n05_callback`; otherwise it routes to `sample_n06_default`.
- Each callback has its own complete localization key (`node.sample.n05.callback` and `node.sample.n06.default`). The engine never concatenates names, pronouns, or sentence fragments. Every branch has a default, so a missing flag changes the line, never breaks the scene.

The same condition system can read clues (`hasClue`) or meters (`stat` with `gte`, `lte`, `gt`, `lt`, or `eq`). Conditions in one `when` array are combined with AND. Use callbacks for remembered kindness, called-out bluffs, "you noticed that too" deductions, and character-specific reactions in later chapters.

## 5. Love Style Profile and the Shareable "Your Love Style" Result Card

Every typed Love Line adds to one of three counters for the active run: `sweet`, `bold`, and `mysterious`. The profile is descriptive, never a pass/fail score. The shareable **"Your Love Style" result card** is generated when the player reaches any ending and can be regenerated from that completed run's ending screen.

### Result Titles

Let `total = sweet + bold + mysterious`. The card is generated only when `total ≥ 1`.

| Profile condition | Card title (design label) | Localization key |
| --- | --- | --- |
| Sweet is strictly highest | **The Open Heart** | `ui.result.title.open_heart` |
| Bold is strictly highest | **The Fearless Flame** | `ui.result.title.fearless_flame` |
| Mysterious is strictly highest | **The Quiet Observer** | `ui.result.title.quiet_observer` |
| Two or three types tie for highest | **The Triple Threat** | `ui.result.title.triple_threat` |

Each title has one pre-authored blurb key (`ui.result.blurb.<title_slug>`). Blurbs are complete localized messages, never assembled from fragments.

### Card Contents

1. **Title and blurb** from the keys above.
2. **Style breakdown:** Sweet, Bold, and Mysterious counts and percentages (`count ÷ total × 100`, rounded to the nearest whole number), shown with labels and numbers as well as color.
3. **Signature line:** the most recently chosen typed choice of the dominant type, resolved from its `textKey` (for The Triple Threat, the most recently chosen typed choice overall). It is shown in quotation marks as the run's collected Love Line.
4. **Closest bond:** the character with the highest Trust; ties break on highest Romance (romanceable characters only, so a platonic character does not win a Romance tiebreak), then by the character's order in the story document. The card shows the character's `nameKey` and a relationship label.
5. **Ending badge:** the ending achieved (`E1`–`E6`), localized through the UI's ending-title key (`ui.ending.<ending_id>.name`).
6. **Footer:** the game title key and a short "Played offline" line (`ui.result.footer.offline`). No personal data is included.

### Presentation and Sharing

- The card is rendered in the existing **burgundy, black, and gold** visual language at portrait 1080×1920: burgundy field, black inner panel, warm gold frame, three labeled style bars, and typographic quote treatment. Style colors are always paired with text labels: Sweet uses gold, Bold uses burgundy, Mysterious uses black with a gold outline. The card is UI-rendered from theme tokens; no final art asset is implied by this specification.
- Sharing exports the card image through the Android share sheet. Sharing is optional, works without an account, has no reward or ad attached, and never includes the protagonist's custom name, device identifiers, ad IDs, or analytics IDs by default.
- The result card is scoped to the completed run's final profile, flags, clues, and meters. Gallery/ending persistence may keep previous cards, but a New Run starts a fresh style profile.
- Ads never appear on the result card or its share flow.

## 6. Interaction With Other Systems

- **Timed choices:** separate quick reactions, off by default. They do not carry `lineType`, do not add style counts, and never gate a Love Line, critical clue, deduction, or ending. Ads never appear during timed choices.
- **Endings:** Love Style is not an ending gate. Every dominant style and The Triple Threat can reach all six endings. Ending conditions use the clue/Trust/Romance thresholds in `docs/outline.md`; the golden ending requires all optional clues and all four Trust meters ≥ 60, not a specific style.
- **Clues and Evidence Board:** Love Lines may grant clues through `addClueIds`; the Evidence Board logic stays separate. Optional clues may reward a Mysterious line, but the five optional clues in the outline remain reachable through non-timed exploration choices.
- **Autosave and replay:** style counts, memory flags, clue ownership, and meters are saved after each choice and restored with chapter snapshots. Replaying a chapter does not erase persistent collections such as outfits, collected Love Lines, or ending gallery entries.
- **Rewarded ads:** no Love Line, memory flag, clue, or result-card element is unlocked by an ad. Ads only appear from clearly labeled menu/collection entry points for optional bonus scenes or bonus outfits.

## 7. Worked Example (`story/sample-chapter.json`)

All three choices at `sample_n03_choice` are Love Lines targeting Wren (`chr_wren`), who starts at Romance 20 / Trust 30:

| Choice | Type | Stored effects | Memory flag | Clue |
| --- | --- | --- | --- | --- |
| `sample_n03_sweet` | Sweet | Romance +2, Trust +4 | `flag.sample.reassured_wren` | None |
| `sample_n03_bold` | Bold | Romance +4, Trust +1 | `flag.sample.challenged_wren` | None |
| `sample_n03_mysterious` | Mysterious | Romance +1, Trust +3 | `flag.sample.noticed_case` | `clue_sample` (optional) |

After any choice, the next node is `sample_n04_branch`. The branch checks `flag.sample.reassured_wren`:

- Sweet → `sample_n05_callback` (Wren remembers the reassurance).
- Bold or Mysterious → `sample_n06_default`.
- Both paths converge on the sample end node.

The sample contains localization keys only; the actual spoken lines, clue text, and callback text live in the English locale catalog under those keys.

## 8. Authoring Checklist

- Write every typed choice as a complete spoken line; it must work as a collectible quote and as a dialogue choice.
- Give every Love Line a clear type; do not use timers, ads, or hidden stat deltas.
- Store the exact Romance/Trust changes in `effects.stats` and keep them close to the baseline table.
- Attach `addClueIds` only when the line genuinely reveals evidence; never make a critical clue exclusive to one type, a timer, or an ad.
- Set a concrete, namespaced memory flag for choices that should be remembered, and give every callback branch a default.
- Keep all player-facing text as complete localization keys; never concatenate prose, names, or pronouns in code.
- Make every style viable and fun: Sweet is not a pushover, Bold is not always reckless, and Mysterious is not dishonest.
