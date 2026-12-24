# Pick Your Love Lines — Clue & Ending Consistency Matrix

**Status:** Phase 1 draft for approval. Author-facing document with full story spoilers.  
**Sources of truth:** `docs/outline.md` (Chapters 1–8, C01–C18, D1–D4, E1–E6), `docs/love-lines.md` (effects/callback rules), `docs/characters.md`, and `schema/story.schema.json`.  
**Scope:** Static consistency audit of every clue against its chapter, culprit path, and all six endings, plus the checklist for later automated branch/ending tests. No build, export, emulator, or test-runner setup is performed in Phase 1.

## 1. Summary

- **Clue inventory:** 18 clues — `C01`–`C18` — comprising **13 critical** (`C01`–`C07`, `C09`, `C10`, `C12`, `C13`, `C15`, `C16`) and **5 optional** (`C08`, `C11`, `C14`, `C17`, `C18`).
- **Culprits:** Three possible culprits at the Chapter 7 accusation: **Theo Calloway**, **Dahlia Reyes**, and **Milo Quintero**. Milo is the true culprit; Theo and Dahlia are false leads.
- **Endings:** Six endings — **E1** The Detective's Vow, **E2** The Heir's Oath, **E3** Above the Fold, **E4** All Our Own Lines, **E5** The Wrong Lead, **E6** The Final Encore.
- **Clue-path rule:** Every ending path guarantees all **13 critical clues**. Optional clues are never required for `E1`–`E5`; only `E6` requires all **5 optional clues**. No clue is incompatible with any ending.
- **Fairness:** No clue, deduction, or ending is gated by an ad or a timed choice. All six endings are reachable with zero ads and timers disabled.

### Legend

**Culprit-path threads**

| Code | Thread | Meaning |
| --- | --- | --- |
| `M` | Milo — true culprit | Evidence establishing the real method, opportunity, hiding place, or motive. Leads to solved endings `E1`–`E4` and `E6` when Milo is named. |
| `T` | Theo — false lead | Evidence that appears to implicate Theo or later clears him. Accusing Theo produces `E5` The Wrong Lead. |
| `D` | Dahlia — false lead | Evidence that appears to implicate Dahlia or explains her motive/source. Accusing Dahlia produces `E5` The Wrong Lead. |
| `F` | Foundation / shared case | Cover-up, timeline, legal, and authorship context shared across paths. `F` is not a fourth culprit. |

**Ending-cell codes**

| Code | Meaning |
| --- | --- |
| `G` | **Guaranteed** on that ending's path: always owned by the time the ending is resolved. |
| `R` | **Required** for that ending: must be owned to unlock it. |
| `O` | **Optional** on that ending's path: may be owned or missed without changing ending eligibility. |
| `—` | **Impossible / incompatible** on that ending's path. No cell uses `—`. |

## 2. Culprit Paths at a Glance

| Path | Accusation and outcome | Endings reached | Clues on this thread | Resolution / clearing logic |
| --- | --- | --- | --- | --- |
| **M — Milo (true)** | Name Milo at the Chapter 7 accusation. Solved run. | `E1`, `E2`, `E3`, `E4`, `E6` | `C01`, `C05`, `C07`, `C10`, `C13`, `C15`, `C18` | `D1`–`D4` establish method, window, and opportunity. In Chapter 8 Milo confesses and opens the prompt box; `C09` + `C12` void the sale, and `C16` grounds Lucia Reyes's co-author credit. |
| **T — Theo (false lead)** | Name Theo at the accusation. Failure path. | `E5` | `C03`, `C06`, `C11`, `C14` | `C03` + `C06` break Theo's bar alibi, but his cufflink fell earlier (`C14`), he was arguing with the foundation's lawyer in the east corridor, and the backstage evidence (`C01`, `C05`, `C13`, `C15`) points to Milo. |
| **D — Dahlia (false lead)** | Name Dahlia at the accusation. Failure path. | `E5` | `C04`, `C08`, `C10`, `C16`, `C17` | `C04`, `C08`, `C16`, and `C17` establish presence, motive, and source, not theft. `C10` time-stamps her last photo at 11:49:10 PM—before the 11:50:00 PM blackout—and the method/opportunity evidence points to Milo. |
| **F — Foundation / shared case** | Not an accusation path; applies across all six endings. | All six | `C01`, `C02`, `C07`, `C09`, `C10`, `C12`, `C16`, `C17` | Establishes the 90-second blackout window, the Marlow sale that would close the Arden, Celeste's reading clause, and Lucia Reyes's authorship credit. |

## 3. Clue × Ending Matrix

Every canon clue is a row. Column totals follow the table.

| ID | Clue | Ch. | Type | Culprit path | Role / use in the case | E1 | E2 | E3 | E4 | E5 | E6 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `C01` | Empty Display Case | 1 | Critical | `M`, `F` | `D4` means with `C05`: glass intact, no forced entry, stage chalk on latch. | G | G | G | G | G | G |
| `C02` | Gala Programme | 1 | Critical | `F` | `D2` cover with `C09`; establishes 11:50 PM, 90-second Blackout Waltz window. | G | G | G | G | G | G |
| `C03` | Calloway Cufflink | 2 | Critical | `T` | `D1` with `C06`; places Theo at the case earlier. Cleared by `C14` and the east-corridor alibi. | G | G | G | G | G | G |
| `C04` | Press Pass Scan | 2 | Critical | `D` | Places Dahlia at the Rotunda service door at 11:48:30 PM; false-lead timeline. Explained by `C10` and her pre-blackout exit. | G | G | G | G | G | G |
| `C05` | Missing Brass Key | 2 | Critical | `M`, `F` | `D4` means with `C01`: only brass override key for the case; missing from the booth; points backstage to Milo. | G | G | G | G | G | G |
| `C06` | Bar Tab Timestamp | 3 | Critical | `T` | `D1` with `C03`; closes Theo's tab at 11:47 PM and breaks his bar alibi. | G | G | G | G | G | G |
| `C07` | Lighting Cue Log | 3 | Critical | `M`, `F` | `D4` window with `C10`: blackout ran automatically 11:50:00–11:51:30 from the stage manager's tablet. | G | G | G | G | G | G |
| `C08` | Draft Headline | 3 | Optional | `D` | Shows Dahlia had an exposé ready before the theft made news; supports motive/foreknowledge, not a deduction. | O | O | O | O | O | R |
| `C09` | Foundation Side Letter | 4 | Critical | `F` | `D2` with `C02`: Marlow sale requires the Arden to close and the play never to be performed or published. With `C12`, voids the sale in solved endings. | G | G | G | G | G | G |
| `C10` | Time-Stamped Manuscript Photo | 4 | Critical | `D`, `M`, `F` | `D4` window with `C07`: manuscript still in the case at 11:49:10 PM; also bounds Dahlia's involvement before the blackout. | G | G | G | G | G | G |
| `C11` | Theo's Promise Letter | 4 | Optional | `T` | Exculpatory context: Theo's signed but unsent pledge to keep the Arden open with personal trust. Not used in a deduction. | O | O | O | O | O | R |
| `C12` | Celeste's Reading Clause | 5 | Critical | `F` | Wren's estate file; with `C09`, voids the sale in solved endings. Present but not enforced in `E5`, where no confession or manuscript recovery occurs. | G | G | G | G | G | G |
| `C13` | Backstage Passage | 5 | Critical | `M` | `D3` and `D4` opportunity with `C15`: hidden route links Rotunda, booth, and prompt desk (~15 seconds each way). | G | G | G | G | G | G |
| `C14` | Masquerade Portrait Proof | 5 | Optional | `T` | Exculpatory: 10:12 PM proof shows Theo's cuff already missing its cufflink before the blackout. Not used in a deduction. | O | O | O | O | O | R |
| `C15` | Crew Sign-Out Sheet | 6 | Critical | `M` | `D3` (with `C13`) and `D4` opportunity: Milo out of the booth 11:50:02–11:51:25 PM during the blackout. | G | G | G | G | G | G |
| `C16` | Celeste's Dedication Letter | 6 | Critical | `D`, `F` | Celeste acknowledges Lucia Reyes as co-author and promises full credit; explains Dahlia's motive and grounds the public-reading credit in solved endings. | G | G | G | G | G | G |
| `C17` | Source's Envelope | 6 | Optional | `D`, `F` | Foundation interoffice envelope with the note that signing moved to the closing toast; corroborates source and timeline for the full-truth `E6`. | O | O | O | O | O | R |
| `C18` | Milo's Cue Note | 7 | Optional | `M` | "For the Arden — keep the lights on." Motive context found before the accusation; not needed for `D4`. | O | O | O | O | O | R |

**Column totals**

| Ending | `G` | `O` | `R` | `—` | Total clues owned on a valid path |
| --- | --- | --- | --- | --- | --- |
| **E1** The Detective's Vow | 13 | 5 | 0 | 0 | 13 guaranteed + 0–5 optional (13–18) |
| **E2** The Heir's Oath | 13 | 5 | 0 | 0 | 13 guaranteed + 0–5 optional (13–18) |
| **E3** Above the Fold | 13 | 5 | 0 | 0 | 13 guaranteed + 0–5 optional (13–18) |
| **E4** All Our Own Lines | 13 | 5 | 0 | 0 | 13 guaranteed + 0–5 optional (13–18) |
| **E5** The Wrong Lead | 13 | 5 | 0 | 0 | 13 guaranteed + 0–5 optional (13–18) |
| **E6** The Final Encore | 13 | 0 | 5 | 0 | 13 guaranteed + 5 required (18) |

**Row check:** 13 critical rows read `G` in all six ending columns; 5 optional rows read `O` in `E1`–`E5` and `R` in `E6`. Every row has six non-empty cells.

## 4. Ending Path Validation

The Chapter 7 Evidence Board `D4` precedes the accusation. `D1`–`D3` are earned on the main path; `D4` is completed before the accusation and is required for a solved run (`E1`–`E4`, `E6`). Naming Theo or Dahlia at the accusation triggers `E5` and skips the heart choice.

| Ending | Accusation | Clue path | Optional clues | Relationship / heart-choice gate | Path verdict |
| --- | --- | --- | --- | --- | --- |
| **E1** The Detective's Vow | Milo | 13 critical `G` + 0–5 optional `O`; `D4` complete | None required | Wren Romance ≥ 60 and Trust ≥ 50; choose Wren | **Valid** — 13–18 clues; no optional clue needed. |
| **E2** The Heir's Oath | Milo | 13 critical `G` + 0–5 optional `O`; `D4` complete | None required | Theo Romance ≥ 60 and Trust ≥ 50; choose Theo | **Valid** — 13–18 clues; `C03`/`C06` are explained, not contradicted. |
| **E3** Above the Fold | Milo | 13 critical `G` + 0–5 optional `O`; `D4` complete | None required | Dahlia Romance ≥ 60 and Trust ≥ 50; choose Dahlia | **Valid** — 13–18 clues; `C10`/`C16` support rather than block the ending. |
| **E4** All Our Own Lines | Milo | 13 critical `G` + 0–5 optional `O`; `D4` complete | None required | Choose "The Arden and its company"; always offered on a solved run | **Valid** — 13–18 clues; guaranteed solved-run fallback. |
| **E5** The Wrong Lead | Theo or Dahlia | 13 critical `G` + 0–5 optional `O`; wrong accusation | None required | No heart choice; `E1`–`E4`/`E6` cannot be selected | **Valid failure path** — 13–18 clues; no solved ending unlocks. |
| **E6** The Final Encore | Milo | 13 critical `G` + all 5 optional `R`; `D4` complete | **All required:** `C08`, `C11`, `C14`, `C17`, `C18` | All four Trust meters ≥ 60 (Wren, Theo, Dahlia, Milo); choose The Final Encore | **Valid** — exactly 18/18 clues; only ending requiring optional clues. |

**Meter baseline reminder:** Romance starts at 20 and Trust at 30 for Wren, Theo, and Dahlia; Milo has Trust only, starting at 30. Meters run 0–100. Love Style (Sweet/Bold/Mysterious) never gates any ending.

## 5. Consistency and Orphan-Clue Verification

| Check | Result |
| --- | --- |
| Clue inventory matches outline | **PASS** — 18 IDs, `C01`–`C18`, contiguous, no duplicates or gaps. |
| Critical / optional split | **PASS** — 13 critical, 5 optional. |
| Chapter mapping | **PASS** — Ch1: C01–C02 (2); Ch2: C03–C05 (3); Ch3: C06–C08 (3); Ch4: C09–C11 (3); Ch5: C12–C14 (3); Ch6: C15–C17 (3); Ch7: C18 (1); Ch8: none (0). Total 18. |
| Every clue mapped to culprit path | **PASS** — every row has at least one of `M`, `T`, `D`, `F`. |
| Every clue mapped to all 6 endings | **PASS** — every row has a valid code in E1–E6; no `—` cells. |
| Orphan clues | **PASS** — 0 orphan clues; all 18 have a role and appear in ending paths. |
| Deductions reference defined critical clues | **PASS** — see deduction audit below; no optional clue is required for `D1`–`D4`. |
| Each ending has a valid clue path | **PASS** — E1–E5: 13 guaranteed + 0–5 optional; E6: 13 guaranteed + 5 required. |
| Cross-ending contradictions | **PASS** — 0 found; see resolved checks below. |
| Ads / timers required for any clue or ending | **PASS** — none. All 18 clues and all 6 endings are reachable with zero ads and timers off. |

### Deduction Audit

| Deduction | Ch. | Clues linked | All defined? | Optional clue used? | Outcome |
| --- | --- | --- | --- | --- | --- |
| `D1` | 3 | `C03` + `C06` | Yes, both critical | No | Theo's bar alibi is false. |
| `D2` | 4 | `C09` + `C02` | Yes, both critical | No | The gala covers the Arden's closure. |
| `D3` | 6 | `C15` + `C13` | Yes, both critical | No | Milo left the booth and had time to reach the Rotunda. |
| `D4` | 7 | (`C10` + `C07`), (`C01` + `C05`), (`C15` + `C13`) | Yes, all critical | No | Milo took *The Velvet Alibi*. |

Every critical clue is accounted for: `C03`/`C06` in `D1`; `C09`/`C02` in `D2`; `C15`/`C13` in `D3` and `D4`; `C01`/`C05`/`C07`/`C10` in `D4`; `C12` in the solved-ending resolution that voids the sale; `C16` in the solved-ending resolution that credits Lucia Reyes; `C04` in Dahlia's false-lead timeline. Optional uses: `C08` (exposé foreknowledge), `C11` (Theo's sincerity), `C14` (Theo's cufflink timeline), `C17` (source and signing time), and `C18` (Milo's motive). None is orphaned.

### Resolved Cross-Ending Checks

1. **Theo is a suspect in `E1`–`E5` but romanceable in `E2`:** `C03` and `C06` only show he was at the case earlier and lied about the bar; `C14` shows his cuff was already missing before the blackout, and the Chapter 8 resolution clears him through the east-corridor witnesses and call log. Romance with Theo in `E2` is therefore consistent. If the player names Theo instead, `E5` triggers.
2. **Dahlia is a suspect in `E1`–`E5` but romanceable in `E3`:** `C04`, `C08`, `C16`, and `C17` establish presence, motive, and source; `C10` proves the manuscript was still in the case at 11:49:10 PM, before the 11:50:00 PM blackout, and `C13`/`C15` point to Milo's method and opportunity. Her exposé and source protection in `E3` are consistent with these facts.
3. **`C09` and `C12` are owned in `E5` but do not void the sale there:** `E5` is a failure path. Without Milo's confession and the recovered manuscript, the foundation rushes the signing through during the chaos. Owning a clue is not the same as successfully presenting the resolution chain; no rule says clues auto-trigger endings.
4. **Optional clues never block `E1`–`E4`:** Optional clues are compatible with every ending. Holding all five does not force `E6`; `E6` is simply added as a heart-choice option when all five optional clues and all four Trust meters ≥ 60 are present. `E1`–`E4` remain selectable.
5. **`E6` includes the platonic route:** `E6` requires Trust ≥ 60 for all four characters, including Milo. It never requires a Romance meter for Milo, and it locks in no single romance.
6. **`C18` can exist on the `E5` path:** `C18` is collected in Chapter 7 before the accusation. It may be owned or missed in `E5`; it neither prevents the wrong accusation nor changes `E5`'s outcome.
7. **Timeline consistency:** `C03` falls at 8:10 PM; `C14` is a 10:12 PM proof that the cuff was already gone; `C06` closes at 11:47 PM; `C04` scans at 11:48:30 PM; `C10` is taken at 11:49:10 PM; `C02`/`C07` place the blackout at 11:50:00–11:51:30 PM; `C15` places Milo out of the booth from 11:50:02 to 11:51:25 PM. No clue contradicts another.
8. **No missing chapters or clues:** Chapters 1–7 contain at least one clue each; Chapter 8 adds none, consistent with the outline. All 18 rows map to a valid chapter and to every ending.

## 6. Automated Branch/Ending Test Checklist (Later CI)

These checks are for the lightweight automated story validator and headless ending walker to be added in a later phase and run in GitHub Actions. Each fixture starts from the canonical story data; none requires a local build, export, emulator, or network access.

### Static Data and Clue Guards

- [ ] **BT-01 — Schema and localization guard:** Every canon story JSON file parses and validates against `schema/story.schema.json`; every player-facing field is a localization key with a matching source-locale catalog entry; no raw-prose fields exist.
- [ ] **BT-02 — Clue inventory:** Clue IDs are exactly `C01`–`C18` (18 total); 13 are `critical` and 5 are `optional`; each `chapterId` matches Section 3; no missing, duplicate, or extra clue IDs exist.
- [ ] **BT-03 — Clue acquisition and fair play:** Every `addClueIds` target resolves to a defined clue. `C01`–`C07`, `C09`, `C10`, `C12`, `C13`, `C15`, and `C16` are granted on the guaranteed path before Chapter 7 ends. `C08`, `C11`, `C14`, `C17`, and `C18` are granted via non-timed optional observation choices and are not required for `D1`–`D4`.
- [ ] **BT-04 — Deduction mapping:** `D1` accepts `C03` + `C06`; `D2` accepts `C09` + `C02`; `D3` accepts `C15` + `C13`; `D4` accepts (`C10` + `C07`), (`C01` + `C05`), and (`C15` + `C13`). Wrong links do not change state, can be retried, and no deduction requires an optional clue.
- [ ] **BT-05 — Orphan guard:** Each `C01`–`C18` has at least one grant effect and at least one declared use (deduction, resolution, or ending context), and appears on at least one ending path. No orphan clue or unreferenced clue ID exists.
- [ ] **BT-06 — No ad/timer gating in data:** No node, choice, clue, deduction, or ending reads ad state; no critical clue or ending is granted exclusively by a timed choice. All six endings are reachable with timers disabled and zero ads watched.

### Ending Fixtures

- [ ] **BT-07 — E1 positive:** Fixture: Chapters 1–7 complete, `D4` complete, accuse Milo, Wren Romance = 60 and Trust = 50, no other romance unlocked, optional clues absent. Heart choice offers E1 and E4; selecting Wren reaches `endingId E1`. E1 succeeds with 13 clues.
- [ ] **BT-08 — E2 positive:** Same fixture shape with Theo Romance = 60 and Trust = 50; E2 and E4 are offered; selecting Theo reaches E2 with 13 clues.
- [ ] **BT-09 — E3 positive:** Same fixture shape with Dahlia Romance = 60 and Trust = 50; E3 and E4 are offered; selecting Dahlia reaches E3 with 13 clues.
- [ ] **BT-10 — E4 fallback:** Fixture: accuse Milo, all romance thresholds below target, optional clues absent or arbitrary. Heart choice offers only E4 (plus E6 only if its conditions are met); selecting "The Arden and its company" reaches E4. A solved run never dead-ends.
- [ ] **BT-11 — E5 via Theo:** Fixture: all critical clues owned, optional subset arbitrary, accuse Theo. The run reaches `endingId E5`; no heart choice is offered; E1–E4 and E6 cannot be selected.
- [ ] **BT-12 — E5 via Dahlia:** Same as BT-11 with Dahlia accused; the run reaches E5 and no solved ending is offered.
- [ ] **BT-13 — E6 positive:** Fixture: accuse Milo, all five optional clues owned (`C08`, `C11`, `C14`, `C17`, `C18`), all four Trust meters = 60. Heart choice offers E6 (plus E4 and any unlocked romance endings); selecting The Final Encore reaches E6 with all 18 clues owned.
- [ ] **BT-14 — Each optional clue is necessary for E6:** Five fixtures, each missing exactly one of `C08`, `C11`, `C14`, `C17`, `C18` while otherwise E6-ready (accuse Milo, all Trust = 60). E6 is absent from the heart choice in every fixture; E4 remains available. (E6 is the only ending affected by optional clue ownership.)
- [ ] **BT-15 — E6 Trust boundaries:** Four fixtures, each setting exactly one of Wren, Theo, Dahlia, or Milo Trust to 59 while all other E6 requirements hold; E6 is absent at 59. Repeating with that meter at 60 makes E6 present. (8 assertions total.)
- [ ] **BT-16 — Romance/Trust boundaries:** For each of Wren, Theo, and Dahlia: Romance 59 with Trust 50 does not unlock that romance ending; Romance 60 with Trust 50 does. Trust 49 with Romance 60 does not unlock it; Trust 50 with Romance 60 does. E4 always remains available on these solved runs. (12 assertions total.)
- [ ] **BT-17 — Heart-choice composition and coexistence:** When E1, E2, E3, E4, and E6 are all unlocked, all five are offered exactly once and in a deterministic order; selecting E1, E2, E3, or E4 still reaches that ending even though E6 is available. E6 is never forced.
- [ ] **BT-18 — Accusation isolation:** Across all optional-clue subsets and regardless of meter totals: accusing Theo or Dahlia yields only E5; accusing Milo never yields E5. A wrong accusation skips the heart choice; a correct accusation with `D4` complete enters the heart-choice flow.

### Graph and State Guards

- [ ] **BT-19 — Graph and canonical IDs:** `startChapterId`, every `entryNodeId`, `nextNodeId`, branch `defaultNextNodeId`, `nextChapterId`, `endingId`, `speakerId`, and `addClueIds` target resolves. Chapters `ch01`–`ch08` are reachable in order; Chapters 1–7 end through `nextChapterId`; Chapter 8's `end` nodes expose all six ending IDs `E1`–`E6`; every node is reachable; no dead ends or orphan nodes exist.
- [ ] **BT-20 — Meter, flag, and snapshot integrity:** Starting meters are Wren/Theo/Dahlia Romance 20 / Trust 30 and Milo Trust 30 only; no Romance delta or condition targets Milo; all deltas clamp to 0–100. Every memory flag tested by a branch or choice is set on a reachable path (or is tested as false in a named fixture), every branch has a default, and chapter-replay snapshots restore clues, flags, meters, and style counts without altering persistent collections.
- [ ] **BT-21 — Localization and callback text:** Every localization key referenced by story data exists in the source-locale catalog; keys match the schema pattern; callback nodes have distinct complete messages rather than concatenated fragments. No hardcoded prose is required by the story JSON or test fixtures.
