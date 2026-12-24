# Google Play Store Listing - Pick Your Love Lines

**Status:** Draft release copy. **Do not submit to Google Play until every item in Section 8 is resolved**, including confirmation of the final package ID. No screenshots, feature graphic, or store assets have been uploaded yet; nothing in this document should be published with bracketed placeholders.

---

## 1. App Identity

| Field | Value |
| --- | --- |
| App name (Play title, max 30 chars) | **Pick Your Love Lines** (19 chars) |
| Package ID | **PENDING USER CONFIRMATION.** Repository placeholder: `com.example.pickyourlovelines` (not for release). The final application ID **must end in `.pickyourlovelines`** (for example `com.<studio>.pickyourlovelines`). |
| Version | 1.0.0 (version code 1) |
| Platform | Android (Google Play), portrait 1080x1920 reference resolution |
| Category | Games > Adventure (alternative to test: Games > Role Playing or Games > Casual) |
| Price | Free |
| In-app purchases | None |
| Ads | Optional rewarded ads only (current build: simulated test-mode overlays with official AdMob test IDs, no live ads). See Section 6. |
| Content rating target | Teen (13+) |
| Languages | English (en) at launch |
| Orientation | Portrait only |
| Engine | Godot 4.3 (GL Compatibility renderer) |
| Developer / publisher | `[DEVELOPER NAME SHOWN ON PLAY]` |
| Support email | `[SUPPORT EMAIL]` |
| Privacy policy URL | `[PUBLIC HTTPS URL FOR docs/privacy-policy.md]` |

## 2. Store Listing Copy

### 2.1 Short description (max 80 characters)

> A gilded gala. A missing manuscript. Six endings. Pick your love lines.

### 2.2 Full description (max 4000 characters)

> **One gilded night. One missing manuscript. Every line you choose writes the ending.**
>
> You are the Arden Theatre's playwright-in-residence and guest curator for Celeste Arden's final gala. At midnight the velvet curtains rise on *The Velvet Alibi* - and by morning, the manuscript is gone. Three people are hiding something. One of them is lying to protect the truth. And your best friend Milo has been holding the whole theatre together with tape, coffee, and charm.
>
> **Pick Your Love Lines** is an original romantic mystery visual novel about the words we choose when the spotlight is on us.
>
> **FALL FOR YOUR OWN LOVE STYLE**
> - 21 typed Love Line choices across seven chapters: Sweet, Bold, or Mysterious.
> - Your choices shape your Love Style - Open Heart, Fearless Flame, Quiet Observer, or Triple Threat - and reveal your signature Love Line.
> - Share or save a 1080x1920 "Your Love Style" result card at any of the six endings.
>
> **INVESTIGATE A GILDED MYSTERY**
> - Eight full chapters, 137 story scenes, and 18 clues to uncover (13 critical, 5 optional).
> - Pin clues to the Evidence Board and solve four deductions to expose what really happened.
> - A wrong accusation has consequences - not every ending waits behind the heart door.
> - Optional timed choices add tension but never block a clue, a Love Line, or an ending.
>
> **FOUR ORIGINAL CHARACTERS, ONE UNFORGETTABLE NIGHT**
> - **Wren Okafor**, a sharp art-crimes detective who trusts evidence more than people.
> - **Theo Calloway**, the foundation heir and gala sponsor whose charm hides old loyalties.
> - **Dahlia Reyes**, an investigative journalist chasing the story behind the theatre's golden name.
> - **Milo Quintero**, the theatre's stage manager and your best friend since drama school.
>
> Three romance routes are open to every player, and Milo's bond is a platonic friendship route. Every character is an adult, and the story is Teen-rated.
>
> **PLAY IT YOUR WAY**
> - Create your curator: name, pronouns, skin tone, face, eyes, hair, and accessories, with a live layered avatar preview.
> - Build a wardrobe of five outfits - three unlocked through play and two optional bonus outfits.
> - Track clues in the Case File, follow relationships in Bonds, replay completed chapters, and fill the Love Lines and Ending galleries.
> - Autosave, adjustable text speed and text size, optional auto-advance, optional timed choices, music and SFX sliders, high-contrast mode, and reduce-motion support.
> - Original clean-silhouette vector art and original music, ambience, and sound effects.
>
> **NO ADS REQUIRED - EVER**
> - All eight chapters, every clue, every Love Line, and all six endings can be completed with zero ads.
> - Rewarded ads are optional, never interrupt the story, and only unlock bonus extras: one bonus scene and two bonus outfits.
> - Ads are never shown mid-dialogue, and choosing "No ads" removes them completely.
>
> *Solve the mystery. Listen to your heart. Pick your love lines.*

### 2.3 What's new (release notes for version 1.0.0)

> First release! Explore all eight chapters of Pick Your Love Lines, collect 21 Love Lines, solve the Evidence Board, and discover all six endings. Includes the character creator, five outfits, galleries, accessibility settings, and optional bonus extras.

### 2.4 Keywords and ASO notes (not shown to users; for title/description research)

- Primary themes: romantic mystery, visual novel, otome-style romance, choose your own adventure, detective mystery, theatre gala, interactive story, dating sim without explicit content, teen-friendly mystery.
- Differentiators to emphasize in reviews and ads: Love Style result card, typed Love Lines (Sweet / Bold / Mysterious), Evidence Board deductions, zero-ads completion, adult cast, original art and soundtrack.
- Do not use other games' names, characters, or trademarks in the title, description, keywords, or ad creatives.

## 3. Content Rating (IARC Questionnaire Guidance)

The target rating is **Teen (13+)**. Answer the IARC questionnaire honestly for the shipped build. Based on the current content:

| Questionnaire area | Expected answer for this build | Notes |
| --- | --- | --- |
| Violence | None / mild | No on-screen violence, gore, weapons, or death shown. The plot involves a missing manuscript, a staged blackout, and a "culprit" reveal. |
| Sexuality | Mild | PG-13 romance only: flirting, dancing, hand-holding, brief kissing. No explicit content, nudity, or sexual violence. |
| Language | None | No profanity in the story script. |
| Controlled substances | None / mild | Brief background references to a "bar tab" and a "closing toast"; no substance use is depicted or encouraged. |
| Gambling, horror, discrimination | None | No gambling, no gore/horror imagery, no discriminatory content. |
| User-generated content / communication | None | No chat, UGC, social features, or online interactions. |
| Data sharing / location | None in current build | No location sharing or user location features. |
| Purchases | None | No in-app purchases; optional rewarded ads are not purchases but must be declared as ads. |
| Ads | Contains ads (optional rewarded test-mode ads in current build) | Complete the Play Console Ads declaration. If live ads ship, re-check the rating and the declaration. |

All characters are adults (ages 28-32), and all content is original. See `docs/characters.md` and `story/story.json`.

## 4. Store Graphics Checklist

| Asset | Requirement | Status / notes |
| --- | --- | --- |
| App icon | 512x512 PNG, 32-bit, no transparency | **To produce** by exporting `icon.svg` at 512x512 and checking Play's icon mask/guidelines. `export_presets.cfg` launcher icon fields are currently empty, so the default Godot icon may be used in the APK until launcher icons are configured. |
| Feature graphic | 1024x500 PNG/JPEG, no transparency | **To design.** Use original burgundy/black/gold key art, the title, and gold mask/interlocking-lines motif. No placeholder labels, no misleading ratings, no other IP. |
| Phone screenshots | 4-8 images, 1080x1920 portrait (16:9), PNG/JPEG | **To capture from the real CI-built APK** (see shot list below). Minimum 2, recommended 8. |
| 7-inch / 10-inch tablet screenshots | Optional | Only if tablet support is declared; portrait layout scales via `canvas_items` stretch. |
| Promotional video | Optional | Only if produced from real gameplay. |

### 4.1 Recommended screenshot shot list (1080x1920)

1. **Title screen** - "Pick Your Love Lines" over the theatre exterior art.
2. **Story dialogue with Wren** - dialogue panel, speaker name, background, and expression portrait.
3. **Love Line choice** - a typed Sweet/Bold/Mysterious choice moment with the prompt.
4. **Evidence Board** - deduction card with clue pins and solved/unsolved state.
5. **Character creator** - avatar preview and option pickers.
6. **Wardrobe** - unlocked outfits and protagonist outfit art.
7. **Ending + result card** - "Your Love Style" card with style title, signature line, and ending name.
8. **Bonus & Extras / consent** - optional bonus cards with test-mode note and consent status (only if it accurately reflects the shipped build; otherwise replace with Case File or Bonds).

Screenshots must be captured from the real build, must not show debug overlays, placeholder flags, test IDs, or the "test mode" labels unless the shipped build still uses them, and must not include text that contradicts the final rating or ad configuration.

## 5. Store Listing Text Rules and Compliance

- Do not claim awards, ratings, downloads, or features that are not present in the shipped build.
- Do not describe the game as "no ads" once live ads are enabled; use "No ads required" and "Optional rewarded ads for bonus extras".
- Do not describe the current build as containing live ads while it only simulates rewarded ads with test IDs. The Play Console Ads declaration must match the final submitted build; the release owner must decide before submission whether to ship the test-mode build (no live ads) or complete the live-ad integration in `docs/privacy-policy.md` Section 4.3.
- Keep the short description at or under 80 characters and the full description at or under 4000 characters (this draft is within both limits; re-count after any edits).
- All assets are original project work; see `CREDITS.md`. Do not use unlicensed fonts, stock art, or third-party characters in store graphics.

## 6. Ads, Consent, and Data Safety Declarations (Play Console)

| Declaration | Current build (test-mode ads) | If live ads are enabled before release |
| --- | --- | --- |
| Contains ads | Yes - optional rewarded ads in test mode; no live ads served | Yes |
| Ads declaration detail | Rewarded ads only, optional, bonus content only, never mid-story | Same placements, served by live SDK |
| Data safety | No data collected, no data shared, encrypted in transit not applicable | Re-complete with Google Mobile Ads SDK data types and sharing disclosures |
| Families / target audience | 13+ only; not opted into Families program | 13+ only |
| Account / sign-in | None | None |
| Purchases | None | None |
| Government app / news app / health app | No / No / No | No / No / No |
| Financial features | None | None |

See `docs/privacy-policy.md` for the full policy and its Data Safety appendix.

## 7. Localization

- Launch language: English (all 541 catalog messages in `story/locales/en.json`, including story text, choices, clues, UI, and endings).
- The settings screen shows a language selector with English only; the localization loader is key-based and ready for additional catalogs, but any new locale must be complete and validated before the store listing advertises that language.

## 8. Pre-Submission Checklist (Store Listing)

- [ ] Confirm the final package ID (must end in `.pickyourlovelines`) and replace `com.example.pickyourlovelines` in `project.godot`, `export_presets.cfg`, and the signed release build.
- [ ] Decide whether v1.0.0 ships with test-mode rewards only (no live ads) or with live ads; update Section 1 / Section 6, `docs/privacy-policy.md`, and the Play Console declarations to match the shipped build exactly.
- [ ] Publish the privacy policy at a public HTTPS URL and replace `[PUBLIC HTTPS URL ...]` plus all other bracketed placeholders (developer name, support email, legal details).
- [ ] Export the 512x512 app icon and configure Android launcher icons in the export preset (the current preset leaves `launcher_icons/*` empty); verify the launcher icon in the CI-built AAB.
- [ ] Capture the 4-8 final screenshots from the signed release build and design the 1024x500 feature graphic using only original, licensed assets.
- [ ] Re-count the short (<= 80) and full (<= 4000) descriptions after final edits.
- [ ] Complete the Play Console content rating questionnaire, Data Safety form, and Ads declaration.
- [ ] Verify the store page has no `[...]` placeholders, no stale "test-mode" wording, and no claims that contradict the shipped build.
- [ ] Review the final store page against `docs/release-checklist.md` before rolling out to production.
