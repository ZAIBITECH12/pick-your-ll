# Pick Your Love Lines — Art & Audio Needs

**Status (updated 2026-12-25):** Implemented. This Phase 1 plan is retained as the asset specification; the shipped assets now exist in the repository and are registered in `CREDITS.md`.  
**Scope:** Required visual, UI, font, music, and sound-effect assets for the Godot 4 portrait Android game, plus the clean silhouette fallback plan and the decisions the user must provide or approve.  
**Companions:** `CREDITS.md` is the authoritative asset/license register; `docs/design.md`, `docs/characters.md`, and `docs/outline.md` define the creative direction.

> **Implementation update:** The clean-silhouette visual style and the procedurally synthesized audio were adopted as the final shipped original project style. On disk now: 9 background SVGs, 32 NPC expression portrait SVGs (4 characters × 8 expressions), 5 protagonist outfit SVGs, `icon.svg` app icon, and 37 WAV files (7 music cues, 2 ambience beds, 28 SFX). No third-party or placeholder-flagged assets are included, and no font files are bundled (Godot's default font is used). The counts and filenames later in this document that differ from this summary were planning targets; the authoritative implemented inventory is Section 2 of `CREDITS.md` (A04–A13). Store graphics/screenshots (A14) are still to be produced by the release owner (`docs/art-needs.md` is retained for the asset specification; see `docs/store-listing.md` Section 4).

## 1. Art Direction and Technical Baseline

- **Format:** portrait 1080×1920 base resolution with safe areas for Android cutouts and system bars; UI/art must remain readable in one-handed play.
- **Visual direction:** deep burgundy, black, and warm gold; art-deco theatre glamour; painterly 2D character portraits with clean silhouettes; theatrical spotlights, velvet curtains, gold linework, and subtle geometric patterns. Avoid visual clutter and dark-on-dark contrast failures.
- **Proposed color tokens (to approve):** burgundy `#5A0F1E`, burgundy shadow `#3A0912`, black `#0B0A0C`, charcoal `#171316`, warm gold `#D4A24C`, pale gold `#F0D58A`, warm ivory `#F6EBDD`. Text sits on dark translucent panels with high contrast; color is never the only carrier of meaning.
- **Rating and representation:** Teen-rated (13+); all characters are adults; outfits and poses are stylish and Teen-appropriate; protagonist creator options are inclusive and not gender-locked; all four NPCs have one signature look in v1 (no alternate NPC outfits planned).
- **Localization-safe art:** backgrounds, props, icons, and cards contain no baked English text that would need translation. Use emblems, masks, gold rules, and symbols instead. Any exception must be approved and listed as a localization dependency.
- **Deliverable formats:** layered sources (for example Krita/PSD/SVG/AI-compatible) plus Godot-ready exports (PNG/WebP for raster art, SVG for icons/ornaments where suitable). Keep transparent portrait exports at sufficient resolution for 1080×1920 portrait display. Stable, descriptive asset filenames are required so `CREDITS.md` and build checks can track them.
- **Implemented (2026-12-25):** the planning targets in this document have been produced as original SVG art and procedurally synthesized WAV audio; see the implementation update at the top of this file and `CREDITS.md` for the actual on-disk inventory. Anything below described as "planned" or "pending approval" is the original Phase 1 wording.

## 2. Character Art

### 2.1 NPC Portrait Expression Set — 4 Characters × 8 Expressions = 32 Portraits

Each NPC needs one transparent painted bust/half-body portrait per expression in their signature gala look, sized for portrait display. Expression IDs are shared across characters so story JSON can reference `expressionId` consistently later.

| Expression ID | Emotional beat | Wren Okafor | Theo Calloway | Dahlia Reyes | Milo Quintero |
| --- | --- | --- | --- | --- | --- |
| `neutral` | Default / observing | Composed, watchful, still | Relaxed, polite, social ease | Attentive, assessing, pen ready | Open, warm, a little tired |
| `warm` | Genuine warmth / reassurance | Rare soft smile, eyes softening | Warm, unforced smile | Unguarded grin, shoulders down | Bright, reassuring grin |
| `amused` | Dry wit / banter | Faint half-smile, one brow lifted | Playful smirk, mischievous eyes | Arched-brow smirk, leaning in | Lopsided joke grin |
| `surprised` | Caught off guard | Eyes sharpened, brows lifted | Mask slips, eyes wide | Eyebrows up, lips parted | Wide-eyed, caught out |
| `concerned` | Worry / empathy | Focused frown, gentle eyes | Earnest, worried brow | Lips pressed, serious listening | Anxious eyes, trying to smile |
| `guarded` | Defensive / resolute | Closed-off, steady, unreadable | Cool and defensive, chin up | Chin lifted, arms crossed, wary | Withdrawn, hurt, avoiding eyes |
| `vulnerable` | Honest / exposed / sorry | Quiet, exposed, steady gaze | Sincere, no performance | Soft, bright-eyed, unguarded | Sorry, tearful, open |
| `blush` | Flustered / romantic beat | Looks away, faint blush | Pleased, bashful smile | Caught off guard, flustered | Embarrassed but pleased |

**Deliverables:** 32 expression portraits total, one signature outfit per character (Wren: tailored black suit with burgundy lining; Theo: burgundy velvet dinner jacket with Calloway-crest cufflinks; Dahlia: black jumpsuit, burgundy silk blazer, gold-rimmed glasses and press pass; Milo: rolled-sleeve black shirt, burgundy waistcoat, gold watch chain, empty brass-key hook and chalk-dusted fingers). Layered source files plus transparent PNG/WebP exports. No NPC alternate outfits or full-body sprites are required for v1.

### 2.2 Protagonist Paper-Doll Creator Kit

The protagonist appears in dialogue and outfit screens as a layered 2D paper-doll portrait. Planned minimum kit for approval:

| Component | Planned minimum | Notes |
| --- | --- | --- |
| Body/skin base | 1 paper-doll base with 5 skin-tone palettes | Fully clothed, Teen-rated, inclusive; no gender-locked parts |
| Face shapes | 3 face shapes | Each supports all 5 protagonist expression overlays |
| Protagonist expression overlays | 5 per face shape — `neutral`, `smile`, `concerned`, `surprised`, `blush` | 15 face/expression layer files total; used in dialogue and outfit preview |
| Eye shapes / eye colors | 3 eye shapes, 5 eye colors | Recolor layers/masks preferred to keep file count manageable |
| Hairstyles / hair colors | 6 hairstyles with recolor masks, 5 hair colors | Styles must fit cleanly with accessories and the masquerade half-mask |
| Accessories | 4 — glasses, earrings, hairpin, masquerade half-mask | Optional toggles; compatible with all face/hairstyle combinations |
| Story outfits | 3 — Curator's Debut (starting gala attire), Celeste's Gala Coat (Chapter 2 unlock), Gilded Masque (Chapter 5 signature ensemble) | Each outfit is a full layered overlay on the paper-doll base |
| Optional bonus outfits | 2 — design pending approval | Rewarded-ad bonus outfits only; optional, clearly labeled, never gate story or endings. If not approved, omit the bonus outfit slots |

**Deliverables:** layered paper-doll sources, recolor masks/palettes, and export layers for all combinations above. If the full creator scope cannot be delivered, reduced scope requires explicit user approval and must be recorded in `CREDITS.md`.

### 2.3 Character Art Count Summary

| Group | Required |
| --- | --- |
| NPC expression portraits | 32 (4 characters × 8 expressions) |
| Protagonist paper-doll | 1 body base, 15 face/expression layers (3 face shapes × 5), 3 eye shapes, 6 hairstyles, 4 accessories, 3 story outfits, 2 optional bonus outfits |
| Clean silhouette fallback kit | Separate reduced kit; see Section 7 |

## 3. Background Art

Nine painted backgrounds cover all eight chapters; no separate backgrounds are planned for the east corridor, coat room, or exterior alley because those moments use the consolidated locations below.

| ID | Background | Chapter usage | Required states / overlays |
| --- | --- | --- | --- |
| `bg_theatre_exterior` | Arden Theatre exterior and glowing marquee at night, gold mask emblem, burgundy awning | Ch1 arrival; Ch8 bookend/ending | One night state; no baked localizable text |
| `bg_grand_lobby` | Gala lobby and coat-room edge; gold masks, burgundy drapes, check-in desk | Ch1 arrival; Ch2 interviews; Ch6 crowd fallout; Ch8 optional wrap-up | One gala-night state |
| `bg_rotunda_display` | Rotunda with the glass display plinth as the focal point | Ch1 theft; Ch2 examination; Ch4/Ch5 returns | Base background + 3 prop overlays: manuscript in intact case, open empty case, latch-and-chalk close-up |
| `bg_ballroom_masquerade` | Ballroom and dance floor with orchestra edge and hanging gold lights | Ch1 gala backdrop; Ch5 Masquerade Waltz; Ch6 overflow; Ch8 celebration | Lit gala state, romantic waltz lighting state, blackout overlay/VFX (not a separate painted plate) |
| `bg_green_room` | Theatre green room with table, mirrors, and cleared wall for the Evidence Board | Ch3 board tutorial; Ch4 confrontation; Ch6 trust choices; Ch8 staging | Clean wall area for the board UI overlay; no baked board text |
| `bg_service_corridor` | Versatile backstage/service corridor with coat-room and passage doors, burgundy carpet, brass sconces | Ch4/Ch6 quiet confrontations; Ch5 passage glimpse; Ch7 route to prompt desk; E5 vanish | One state; two lighting cues (gala spill / backstage shadow) |
| `bg_lighting_booth` | Stage manager's lighting booth with console, key hook, clipboard, and stage window | Ch2 missing key; Ch3 cue log; Ch6 empty booth | One state; empty-booth variant uses same plate plus UI/prop cue |
| `bg_prompt_desk` | Backstage prompt desk nook with the old prompt box as focal point, cue sheets, burgundy ribbon | Ch7 final board/accusation lead-in; Ch8 confession and prompt-box opening | One state with closed/open prompt-box prop overlay |
| `bg_main_stage` | Main stage with burgundy curtains, gold proscenium, polished boards, spotlight | Ch7 accusation; Ch8 ending epilogues | One master plate + 3 lighting composites: `closing` (gala closing ceremony), `empty` (quiet waltz / E1, E4), `opening` (E6 opening night) |

**Totals:** 9 base backgrounds, 3 Rotunda prop overlays, 1 prompt-box prop overlay, 3 main-stage lighting composites, and 2 ballroom lighting states/overlays. All are 1080×1920 portrait masters with safe areas and no baked localizable text.

**Optional stretch (not required for v1):** six ending key illustrations (one per ending). If produced, they must be final original/licensed assets and recorded in `CREDITS.md`; they cannot substitute for final backgrounds unless approved.

## 4. UI Art and UX Needs

### 4.1 Visual System Kit

- Original UI theme tokens and 9-slice/vector pieces built from the burgundy/black/gold palette: panels (translucent black, burgundy, gold-outlined), dialogue box, speaker nameplate, primary/secondary/ghost buttons with normal/pressed/disabled/focus states, choice buttons, tabs/pills, modal frame, toast banner, scrollbar, dividers, art-deco corner ornaments, subtle velvet/paper grain, and high-contrast variants.
- Gold is used for frames, focus states, clue pins, and emphasis; burgundy for primary selection/romance emphasis; black for readable content fields. Text and icons always carry meaning alongside color.
- Minimum touch target 48dp, safe-area-aware margins, 30–40% text expansion tolerance, clear focus states, and no baked translatable text in UI art.

### 4.2 Screens and Flows

| Screen / flow | UI art and layout needs |
| --- | --- |
| Title / Continue | Logo/wordmark, gala backdrop, Continue / New Run / Settings / Credits, version and offline indicators |
| Character Creator | Large paper-doll preview, tabbed category selectors (face, eyes, hair, color, accessories), swatches, name/pronoun controls, reset/randomize, safe-area-friendly controls |
| Story / Dialogue HUD | Background, character portrait, dialogue panel with nameplate, continue/auto-advance indicators, pause/menu top bar, clue/Love Line/outfit toast slots |
| Choice / Love Line tray | Full-line choice buttons (2–6, normally 3), optional selected-style feedback glyphs, optional timer ring if timed choices are enabled, scroll-safe for long localized lines |
| Case File | Clue card grid/list, critical/optional filter tabs, clue detail panel with icon, title, summary, source note |
| Evidence Board | Board surface with clue pins/strings, question slots, accessible list-based "Select clues" mode, deduction cards, free hint panel, retry state |
| Relationships | Four character cards with portrait thumbnails, name/role, Romance and Trust bars with labels and numeric values; Milo shows Trust only |
| Chapter Map | Eight chapter nodes with locked/current/completed/replay states and clue/outfit progress badges |
| Love Lines gallery | Burgundy-and-gold quote cards organized by character and chapter, favorite toggle, locked/collected states |
| Ending gallery | Six ending cards/badges with locked/unlocked states and replay entry |
| "Your Love Style" result card | 1080×1920 share card layout: title, blurb, three labeled style bars, signature line, closest bond, ending badge, offline footer; preview + Share button |
| Settings & Accessibility | Audio, Reading, Gameplay, Accessibility, Language, Profile, and Data/privacy tabs; sliders, toggles, text-size controls, high-contrast and reduced-motion previews |
| Pause / modals / toasts | Pause menu, confirmation dialogs, autosave indicator, offline banner, error/retry states, data-reset confirmation |
| Optional Bonus / Rewards | Clearly labeled optional bonus scene/outfit cards, offline/unavailable state, player-initiated ad entry with confirmation; no story-gating controls and no ad banner art |
| Credits / Licenses / Privacy | Scrollable credits and license list with headings for original assets, fonts, engine, and third-party notices; ad privacy/consent entry where required |

### 4.3 Icon and Logo Needs

- **System/navigation icons (12):** back, close, pause/menu, settings, audio, text/reading, accessibility, language, profile/edit, share, check, warning.
- **Status/feedback icons (6):** offline, lock, autosave, timer, hint, optional-bonus/play.
- **Feature icons (12):** Case File/clue, Evidence Board, Romance heart, Trust shield, Love Lines card, Sweet glyph, Bold glyph, Mysterious glyph, wardrobe/outfit, Chapter Map, ending gallery, replay.
- **Clue icons (18):** one original gold-line icon per canon clue ID `C01`–`C18`, legible at 64px and delivered at 256×256 or vector; always paired with the clue title and critical/optional label.
- **Brand/logo:** original wordmark for the approved final title, an Android adaptive launcher icon (foreground + background layers, plus monochrome), and a 512×512 Play Store icon when store submission begins. Proposed motif: a gold masquerade mask framed by two interlocking dialogue/heart "lines" and a curtain sweep. No unlicensed stock emblems or traced marks.
- **Total icon count:** 48 app/UI/clue icons (12 + 6 + 12 + 18), plus wordmark and launcher icon set.

### 4.4 UI Accessibility and Localization Notes

- Provide high-contrast, large-text, and reduced-motion layout behavior; disable nonessential transitions when reduced motion is on.
- Evidence Board list mode must mirror drag/link outcomes exactly. Never require dragging, color discrimination, audio, or a timer to progress.
- All labels, clue text, buttons, and cards resolve from localization keys; icons that carry meaning always have a visible text label or accessible name. Result-card copy uses pre-authored complete messages, not concatenated fragments.
- Support safe-area changes and OS font scaling or the in-game text-size setting without clipping choices or dialogue.

## 5. Open-License Fonts (Candidates — Not Yet Bundled)

No font files are currently included. The proposed stack uses **SIL Open Font License 1.1** families pending user approval; when approved, the official copyright notice and `OFL.txt` must be bundled and registered in `CREDITS.md`.

| Role | Recommended candidate | License | Why / notes |
| --- | --- | --- | --- |
| Display / titles / chapter and ending headers | **Cormorant Garamond** | SIL OFL 1.1 | Theatrical high-contrast serif that fits burgundy/gold gala elegance; use at large sizes only, not for small body text |
| Dialogue and long-form reading | **Source Serif 4** | SIL OFL 1.1 | Highly readable serif with strong screen clarity and broad Latin coverage; supports long localized lines |
| UI controls and accessible reading mode | **Atkinson Hyperlegible** | SIL OFL 1.1 | Designed for legibility and clear letter disambiguation; strong for buttons, labels, and accessibility mode |
| UI sans-serif alternate | **Inter** | SIL OFL 1.1 | Clean, widely supported sans for dense labels and settings |
| Localization fallback | **Noto Sans** (or matching Noto script family for an approved locale) | SIL OFL 1.1 | Broad script coverage when additional locales are approved; bundle only the needed script families |
| Display/body alternate | **EB Garamond** | SIL OFL 1.1 | Classic bookish alternate if Cormorant or Source Serif is not approved |

**Font requirements:** deliver TTF/OTF or variable fonts from official releases; keep license texts; verify glyph coverage for English, diacritics, punctuation, curly quotes, em dashes, ellipses, numerals, and any approved future locale; define fallback chains so missing glyphs do not render as boxes. Do not use unlicensed system fonts or rename/modify OFL fonts in ways that violate Reserved Font Names.

## 6. Audio Needs

No audio files are currently included. All cues must be instrumental (no vocals, no lyrics, no unlicensed samples/melodies) and must be original or commercially licensed with proof recorded in `CREDITS.md`.

### 6.1 Music Cues — 7 Tracks

| Cue ID | Use | Direction | Target length / loop |
| --- | --- | --- | --- |
| `mus_title` | Title screen, menu, result card | Elegant, mysterious gala theme; warm strings, piano, subtle waltz pulse | 60–90 s loop |
| `mus_gala` | Arrival, lobby, ballroom, gala backdrop | Warm, inviting gala waltz/strings with lively party energy | 90–120 s loop |
| `mus_masquerade` | Chapter 5 Masquerade Waltz centerpiece | Sweeping romantic waltz; strings, harp, piano; more lush than `mus_gala` | 90–120 s loop |
| `mus_investigation` | Case File, Evidence Board, interviews | Light plucked jazz / pizzicato curiosity; thoughtful and playful | 60–90 s loop |
| `mus_suspense` | Theft, confrontations, cliffhangers, blackout | Low pulse, muted strings, restrained percussion; tense but Teen-appropriate | 60–90 s loop |
| `mus_romance` | Intimate romance beats and Masquerade partner moments | Warm piano and strings; tender and hopeful | 60–90 s loop |
| `mus_ending` | Ending and epilogue scenes | Hopeful theatrical curtain-call theme; resolves the mystery with warmth | 30–60 s loop or short suite |

### 6.2 Ambience Beds — 2 Loops

| Cue ID | Use | Direction | Target length |
| --- | --- | --- | --- |
| `amb_gala_crowd` | Lobby/ballroom under music | Soft party murmur, glasses, distant laughter; non-distracting | 30–60 s loop |
| `amb_backstage` | Booth, corridor, prompt desk | Quiet theatre room tone, faint light hum, distant muffled gala | 30–60 s loop |

### 6.3 Sound Effects — 28 Cues

| Group | Cue IDs | Notes |
| --- | --- | --- |
| UI (6) | `sfx_ui_tap`, `sfx_ui_back`, `sfx_ui_toggle`, `sfx_ui_confirm`, `sfx_ui_unavailable`, `sfx_ui_page` | Short, soft, non-fatiguing; respect sound-effect slider |
| Story / Love Lines (8) | `sfx_text_advance`, `sfx_choice_sweet`, `sfx_choice_bold`, `sfx_choice_mysterious`, `sfx_clue_found`, `sfx_love_line_collected`, `sfx_outfit_unlock`, `sfx_chapter_sting` | `sfx_text_advance` must be very subtle and optional; the three choice chimes should be distinct but gentle; chapter sting supports cliffhanger endings |
| Evidence Board (5) | `sfx_pin_place`, `sfx_link_correct`, `sfx_link_wrong`, `sfx_deduction_solved`, `sfx_hint` | Wrong link is soft and non-punitive; deduction solved is a rewarding resolved chime |
| Theatre / world (8) | `sfx_lights_out`, `sfx_latch_click`, `sfx_footstep`, `sfx_phone_buzz`, `sfx_camera_shutter`, `sfx_curtain`, `sfx_bell`, `sfx_applause` | Support blackout, theft, clue photos, closing bell, and ending curtain call |
| Optional bonus (1) | `sfx_bonus_unlock` | Plays only after a rewarded ad completes and an optional bonus scene/outfit unlocks |

### 6.4 Audio Direction, Delivery, and Accessibility

- **Mood families:** warm strings/piano for romance, light plucked jazz for investigation, low pulse for suspense, plus gala ambience, matching `docs/design.md`.
- **Delivery:** loopable OGG Vorbis files for the game, with WAV masters and loop metadata archived; consistent loudness; clean loop points; source project/stems preferred for music.
- **Fairness and accessibility:** no audio-only clues or deduction solutions; meaningful non-speech cues have visual equivalents or captions; separate Music and SFX sliders; respect device audio focus; no voiced dialogue in v1. All six endings and all clues must remain fully playable with sound muted.
- **Licensing:** music/SFX must be original commissioned/in-house work or carry a written commercial license permitting looping, modification, Android distribution, and store/promotional use. No unlicensed downloads, unclear "royalty-free" tracks, or NonCommercial/NoDerivatives terms without explicit user approval and legal confirmation.

## 7. Clean Silhouette Fallback Plan

> **Placeholders are not final — resolved for this build.** The finished clean-silhouette kit has been adopted as the final original visual style, is registered as `FINAL — original clean-silhouette project art` in `CREDITS.md` A13, and no placeholder flags remain in the repository. The placeholder policy below continues to apply to any future temporary asset.

### 7.1 When the Fallback Applies

- **Development placeholder:** before final art is delivered, internal builds may use the silhouette kit with placeholder flags. Placeholders must not appear in release exports, store screenshots, trailers, or marketing.
- **Emergency production fallback (requires user approval):** if final portraits, backgrounds, or creator layers are not delivered and approved by the Phase 3 content lock / Phase 4 entry review, the user chooses either (a) delay the release until full final art is ready, or (b) approve a finished clean-silhouette visual style as the shippable final look. There is no silent placeholder-to-final substitution.

### 7.2 Fallback Kit Contents

| Asset group | Fallback deliverables | Notes |
| --- | --- | --- |
| NPC silhouettes | 4 original character bust silhouettes — Wren, Theo, Dahlia, Milo | Distinct shape language: Wren's tailored lapels and coat; Theo's swept hair and velvet jacket; Dahlia's sharp blazer, glasses, and press pass; Milo's curls, waistcoat, watch chain, and tool-belt outline |
| Expression cues | 8 reusable gold-line expression glyphs matching the core expression IDs | Placed beside the speaker nameplate so emotion stays readable without facial detail |
| Background plates | 9 clean silhouette/architectural plates matching Section 3 IDs, plus 3 Rotunda prop overlays and 3 stage lighting composites | Bold black/burgundy shapes with gold rim highlights; focal objects (display case, booth console, prompt box, stage curtains) remain instantly readable; no baked text |
| Protagonist kit (reduced scope, requires approval) | 1 silhouette bust base, 3 hairstyle silhouettes, 4 accessories, 3 story outfit overlays, palette recolors for 5 skin tones, 5 hair colors, and 5 eye colors | Reduced versus the full creator (3 face shapes, 6 hairstyles, 5 expression overlays). Approving this fallback also approves the reduced creator scope. |
| Clue icons | Reuse the 18 original gold-line clue icons from the UI kit | Clue title, type, and summary always appear as text |
| UI and result card | Reuse the burgundy/black/gold UI theme, panels, icons, and result-card layout | No separate illustration dependency; share card remains fully functional |

### 7.3 Style Rules for the Fallback

- Clean, original vector shapes with 2–3 flat tones plus a warm gold rim light on burgundy/black; crisp edges at 1080×1920; no traced or copied silhouettes from existing characters or media.
- Silhouettes never carry plot-critical information alone: speaker names, dialogue, clue text, expression glyphs, and UI labels always communicate the meaning.
- Expression glyphs use the same eight IDs as the full portrait set (`neutral`, `warm`, `amused`, `surprised`, `concerned`, `guarded`, `vulnerable`, `blush`).
- All fallback files are original project work and, if shipped as final after approval, are recorded as **FINAL — original silhouette art** in `CREDITS.md` with placeholder flags removed.

### 7.4 Release Gate

- Asset manifest entries carry a `placeholder` flag (and `CREDITS.md` status). A release export check must fail if any referenced asset is still flagged `PLACEHOLDER — NOT FINAL`.
- Store screenshots and trailers must use only assets marked **FINAL**.

## 8. What the User Must Provide or Approve

| # | Item | What the user must provide or approve | Timing / why |
| --- | --- | --- | --- |
| 1 | Final app title and brand | Approve the final title/wordmark direction (or confirm "Pick Your Love Lines" as final) before wordmark/logo and launcher icon work is finalized | Before logo/app icon production; final title also needed for store listing |
| 2 | Asset sourcing and budget | Choose original commission/in-house vs. commercial licensing for art, music, SFX, icons, and fonts; approve the budget and whether any generative-AI-assisted assets are allowed and under what terms | Before commissioning or purchasing any asset |
| 3 | Art direction and palette | Approve the burgundy/black/gold palette tokens, art-deco direction, painterly style, and text-free background/localization rules | Before artists begin final work |
| 4 | Character designs and creator scope | Approve the four adult NPC designs, their 8-expression sets, the 32-portrait count, protagonist paper-doll options (including 5 expression overlays, 3 face shapes, 6 hairstyles), and the 3 story outfits + 2 optional bonus outfits scope | Before portrait and creator production; reduced scope needs written approval |
| 5 | Backgrounds and UI scope | Approve the 9 backgrounds, overlays/stage variants, 48-icon set, overall screen list, and the "Your Love Style" result-card layout | Before background/UI production |
| 6 | Fonts | Approve the open-license font stack (recommended: Cormorant Garamond + Source Serif 4 + Atkinson Hyperlegible, with Inter/Noto Sans as fallbacks), confirm license-text bundling, and approve any future locale font list | Before fonts are downloaded and bundled |
| 7 | Music and sound | Approve the 7 music cues, 2 ambience beds, 28 SFX cues, instrumental-only/no-VO plan, and the written license/commission terms for each track and sound; decide whether to commission original music or license existing tracks | Before audio production or licensing |
| 8 | Store and release art | Approve Play Store icon, feature graphic, and screenshot production using final assets only; approve the 4–8 screenshot scenes when created | Near Phase 4, after final assets and UI are integrated |
| 9 | Silhouette fallback decision | Decide in advance whether the clean silhouette fallback may be used as a final shipped style if full art slips, and approve the reduced creator scope if so; otherwise confirm release will wait for full final art | Before Phase 3 content lock / Phase 4 entry; revisit at the Phase 4 go/no-go gate |
| 10 | Rights and credits | Provide legal credit names, creator/studio attribution, commissioning agreements or licenses, invoices/license proofs, and approval of final credit lines in `CREDITS.md` | As each asset is delivered and before it is marked FINAL |
| 11 | Rating and content confirmation | Confirm Teen-rated visual boundaries (outfits, poses, romance art, no explicit content) and inclusive creator representation; confirm no real-person likenesses or copied characters | Before final character/outfit approvals |
| 12 | Ad-related bonus scope | Confirm whether the 2 optional rewarded-ad bonus outfits and any optional bonus scenes are in scope; approve clearly labeled, player-initiated entry points. AdMob test IDs only until production IDs are separately approved; no ads in dialogue or story flow | Before bonus outfit art or ad entry UI is finalized |

## 9. Asset Readiness Checklist (For Later Phases)

- [ ] Art direction, palette tokens, and final app title approved
- [ ] Asset sourcing/budget and generative-AI policy approved
- [ ] Font stack approved; OFL texts and copyright notices filed
- [ ] 32 NPC expression portraits delivered and approved
- [ ] Protagonist paper-doll kit, 3 story outfits, and optional bonus outfits delivered and approved
- [ ] 9 backgrounds, prop overlays, and stage variants delivered and approved
- [ ] UI theme, 48 icons, wordmark, launcher icon, and result-card layout delivered and approved
- [ ] 7 music cues, 2 ambience beds, and 28 SFX delivered with license/commission proof
- [ ] Store graphics and screenshots produced from final assets only (near release)
- [ ] Silhouette fallback approved or full final art delivered before Phase 4
- [ ] Every delivered asset recorded in `CREDITS.md` as **FINAL** with creator, license, attribution, and proof on file
- [ ] Release placeholder scan passes with zero `PLACEHOLDER — NOT FINAL` assets
