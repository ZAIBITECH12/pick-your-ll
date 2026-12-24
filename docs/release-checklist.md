# Release Checklist - Pick Your Love Lines

**Status:** Living release gate. Items marked **[x] Done in repo** are implemented and verifiable from the repository; items marked **[ ] Owner action** require the release owner, GitHub Actions, Google Play Console, or a real device. **Do not publish to Google Play until every blocker is closed.**

> **Current release blockers:** (1) final Android package ID is pending user confirmation (placeholder `com.example.pickyourlovelines`; final must end in `.pickyourlovelines`); (2) no signed release AAB exists yet (debug APK workflow only); (3) Play Console declarations, store graphics, and bracketed policy/listing placeholders are not filled in; (4) launcher icons are not configured in the export preset. **Verified green on GitHub at commit `6cec391` on 2026-12-25:** `CI` run #2 and `Android Debug APK` run #2 (artifact `pickyll-debug-apk`); see Sections C.2 and H for run and artifact URLs.

---

## A. Release-Owner Decisions and Placeholders

| # | Item | Current state in repo | Action required | Blocker? |
| --- | --- | --- | --- | --- |
| A1 | Final package ID | `com.example.pickyourlovelines` in `project.godot` and `export_presets.cfg` | User confirms final ID ending in `.pickyourlovelines`; update every reference before uploading anything to Play | **Yes** |
| A2 | Studio / legal entity, address, privacy email | Not set; bracketed placeholders in `docs/privacy-policy.md` | Fill and legal-review the policy | **Yes** |
| A3 | Privacy policy URL | Not hosted; `[PRIVACY POLICY URL]` placeholder | Publish `docs/privacy-policy.md` at a public HTTPS URL; add to Play Console | **Yes** |
| A4 | Support email, developer name | Bracketed placeholders in `docs/store-listing.md` | Fill in Play Console and listing copy | **Yes** |
| A5 | Live ads vs. test-mode-only v1.0.0 | Test-mode simulated rewarded ads only, official AdMob test IDs, no ad SDK, no live requests | Decide whether v1.0.0 ships with no live ads or completes `docs/privacy-policy.md` Section 4.3 (real SDK/UMP, production IDs, Data Safety, ads declaration) before release | **Yes** |
| A6 | Launcher icons | `export_presets.cfg` `launcher_icons/*` are empty; `icon.svg` exists | Export 512x512 store icon and configure Android launcher/adaptive icons; verify on device | **Yes** |
| A7 | Store graphics | None produced in repo | Capture 1080x1920 screenshots from the real build; design 1024x500 feature graphic; review against `docs/store-listing.md` Section 4 | **Yes** |
| A8 | Final title / brand approval | Working title "Pick Your Love Lines" used throughout | Confirm final title and icon/brand direction | No (confirm before store submission) |
| A9 | Art/audio sign-off | Original clean-silhouette SVG art and procedurally synthesized WAV audio are implemented and registered in `CREDITS.md` as original project work | Confirm acceptance of the finished original style for release (no placeholder flags remain) | No (confirm before release) |
| A10 | Target SDK / engine version | Godot 4.3-stable pinned in workflows; Android SDK 34 packages in debug workflow | Check Play Console's current target API requirement and raise `gradle_build/target_sdk` / SDK packages / Godot version if needed (`docs/signing-guide.md` Section 8) | **Yes** (at build time) |
| A11 | Version code / name | `version/code=1`, `version/name="1.0.0"`, `config/version="1.0.0"` | Increment version code for every Play upload | At each release |

## B. Content, Design, and Compliance (repository-verifiable)

- [x] **All story prose lives in keyed JSON under `story/`** (`story/story.json`, `story/locales/en.json`, `story/deductions.json`, `story/outfits.json`, `story/timed.json`, `story/bonus.json`, `story/endings.json`). `scripts/*.gd` renders text through `StoryEngine.t()` / `format_key()`; no story prose is hardcoded in game scripts and no translated fragments are concatenated.
- [x] **Canon complete:** 8 chapters (`ch01`-`ch08`, 137 nodes), 4 characters (`chr_wren`, `chr_theo`, `chr_dahlia`, `chr_milo`), 18 clues (`C01`-`C18`: 13 critical, 5 optional), 4 deductions (`D1`-`D4`), 5 outfits, 6 endings (`E1`-`E6`), 21 typed Love Line choices (7 chapters x 3 styles), 1 optional timed choice node (`ch03_timed`, default 15 s; timeout selects `ch03_timed_wait`), 3 optional bonus rewards.
- [x] **All six endings are reachable and completable with zero ads.** E1-E3 require Romance >= 60 and Trust >= 50 for the chosen romance lead; E4 (company) is always offered; E5 is the wrong-lead ending and skips `ch08_heart`; E6 requires optional clues `C08, C11, C14, C17, C18` and Trust >= 60 with all four characters. The full story, all critical clues, and every ending are achievable with consent set to "No ads" and no rewarded ad watched.
- [x] **Rewarded ads are optional and bonus-only:** one bonus scene (`bonus_scene_after_hours`) and two bonus outfits (`outfit_bonus_starlight`, `outfit_bonus_velvet_rose`). Claiming rewards never grants clues, deductions, meters, Love Lines, or endings.
- [x] **No ads mid-dialogue:** the ad overlay can only be opened from the Bonus & Extras screen after explicit consent; there are no interstitials, banners, or story-screen ad placements.
- [x] **Consent gating:** default `unknown` blocks rewarded ads and opens the consent dialog; `personalized` and `non_personalized` allow the simulated test ad; `none` blocks ads permanently and the game remains fully playable. Consent is changeable in Settings and Bonus & Extras.
- [x] **AdMob test IDs only, no live requests:** `scripts/ads_service.gd` is pinned to `TEST_MODE = true`, app ID `ca-app-pub-3940256099942544~3347511713`, rewarded unit `ca-app-pub-3940256099942544/5224354917`; `create_test_session()` reports `liveRequest: false`; the overlay is a local 5-second countdown.
- [x] **Teen-rated, adult cast, original content:** all characters are adults (ages 28-32); romance is PG-13 (flirting, dancing, hand-holding, brief kissing); no explicit content, violence, or profanity; no third-party IP.
- [x] **Portrait 1080x1920, burgundy/black/gold:** `project.godot` viewport 1080x1920, stretch `canvas_items`/`expand`, handheld orientation portrait; UI palette and art use burgundy/black/gold.
- [x] **Original assets only, registered in `CREDITS.md`:** 9 background SVGs, 32 NPC expression portraits (4 characters x 8 expressions), 5 protagonist outfit SVGs, `icon.svg`, 37 WAV audio files (7 music cues, 2 ambience beds, 28 SFX), all original project work. No unlicensed third-party art, audio, or fonts are bundled (system default font only).
- [x] **No placeholder-flagged assets:** the clean-silhouette art and synthesized audio are documented as final original project work, not placeholders. Re-check that no file or string says "PLACEHOLDER - NOT FINAL" before upload.
- [x] **No TODO/FIXME stubs or secrets in tracked files.** No keystore, password, API key, or base64 credential is present.
- [x] **Core gameplay systems implemented:** title/continue/new game/creator, character creator and profile editor, typewriter dialogue, 8-chapter story flow, meter feedback, Case File, Evidence Board (player-driven deductions; D4 gate at `ch07_board_reminder`), Bonds, Wardrobe, Chapter Map with replay, Love Lines gallery, Ending gallery, Bonus & Extras with consent and simulated rewarded ads, Settings (audio, reading, gameplay, accessibility, language, ad consent, profile edit), Credits, Ending screen with shareable 1080x1920 "Your Love Style" result card (PNG saved to `user://result_card.png` + clipboard summary), autosave on advance/choice/board solve/background/app close.
- [x] **Accessibility & comfort:** music/SFX sliders, text speed (10-80) and text size, auto-advance, optional timed choices (10/15/20 s), feedback toggle, reduce motion, high contrast, haptics.
- [ ] **Owner action:** confirm `data/chapters/chapter1.json` and `scenes/main_menu.tscn` / `story_screen.tscn` / `settings.tscn` (earlier scaffold scenes and a separate Chapter 1 fixture, reached only via the convenience `start_chapter("chapter1")` API) are not part of the release flow and may stay as development fixtures. The shipped `run/main_scene` is `res://scenes/main.tscn` (`scripts/main.gd`), which loads the canonical `story/` data.
- [ ] **Owner action:** verify the exported AAB manifest permissions (e.g. `aapt2 dump permissions` / `apkanalyzer`) and update `docs/privacy-policy.md` if any permission or SDK differs from what is described.

## C. Automated Verification (run before every release)

### C.1 Local / CI-safe checks (Node only, no installs)

```bash
node --test tests/story.test.mjs        # 19 story/engine tests
node tools/_build_aux.mjs               # regeneration must be idempotent (no diff to story JSON/locales)
git status --short                      # no unexpected changes after regeneration
```

- [x] `node --test tests/story.test.mjs` passes locally (19/19: schema, catalog, clue/ending consistency, all six endings, heart-choice boundaries, E5 paths, flags/Love Lines, timed choice, randomized playthroughs, aux data).
- [x] `node tools/_build_aux.mjs` is idempotent (`story/locales/en.json` unchanged on rerun; 541 keys).
- [x] Static verification of every `engine.t()` / `format_key()` key used by scripts against `story/locales/en.json`, asset existence for all 9 backgrounds, 32 portraits, 5 outfits, 37 audio files, and `icon.svg`.
- [x] **Verified green on GitHub (2026-12-25, commit `6cec391`):** `.github/workflows/ci.yml` `docs-and-data` job — docs exist, JSON valid, Node story tests (19/19). Run #2: https://github.com/ZAIBITECH12/pick-your-ll/actions/runs/51661421988
- [x] **Verified green on GitHub (2026-12-25, commit `6cec391`):** `.github/workflows/ci.yml` `godot-headless-tests` job (`godot --headless --path . --import`, then `godot --headless --path . --script tests/run_tests.gd`; exit 0, 845 checks / 0 failures). Run #2: https://github.com/ZAIBITECH12/pick-your-ll/actions/runs/51661421988. The same GDScript suite also passes locally against Godot 4.3-stable (845 checks / 0 failures); it covers script compilation, catalog/assets, deduction rules, all six endings, manual board D4 gate, save/load round trip, Love Style math, ads/consent/bonus rules, and chapter replay.

### C.2 GitHub Actions debug APK

- [x] **Verified green on GitHub (2026-12-25, commit `6cec391`):** `.github/workflows/android-debug.yml` run #2 succeeded and uploaded artifact **`pickyll-debug-apk`** (artifact ID `17798567850`, 34,780,688-byte zip containing `build/pickyll-debug.apk`, 35,041,935 bytes). Run: https://github.com/ZAIBITECH12/pick-your-ll/actions/runs/51661421968 — artifact download: https://github.com/ZAIBITECH12/pick-your-ll/actions/runs/51661421968/artifacts/17798567850
- [ ] **Owner action:** download the artifact and confirm it installs on an Android device (package `com.example.pickyourlovelines` until A1 is resolved; debug-signed, not for Play).

## D. Manual Device Smoke Test (on the CI-built APK)

Record device model, Android version, and build/run URL. Check each item:

- [ ] App launches to the title screen in portrait; title art, music, and menu buttons display correctly at 1080x1920 reference with no clipped text or unsafe-area overlap.
- [ ] **New Game** opens the creator; name, pronouns, skin, face, eye shape/color, hair style/color, and accessory options update the avatar preview; **Start** begins Chapter 1 and autosaves.
- [ ] Dialogue: typewriter reveals text; tapping completes/advances; speaker, expression portrait, background, and music update; no placeholder or missing-asset visuals appear anywhere in 8 chapters.
- [ ] Choices: typed Love Line choices grant the matching style count and feedback; locked choices never appear; one optional timed choice (when enabled in Settings) defaults correctly on timeout and both outcomes continue the same story.
- [ ] **Case File** lists owned clues with critical/optional badges and progress `owned / 18`; **Bonds** shows meters for all four characters (Milo platonic only).
- [ ] **Evidence Board:** wrong or incomplete checks show a retryable message and never consume clues; solving D1-D4 persists. At `ch07_board_reminder`, the story cannot proceed until D4 is solved on the board; after solving D4, advancing reaches the accusation.
- [ ] **Accusation and endings:** complete at least E1, E2, E3, E4, E5 (wrong lead, via Theo or Dahlia), and E6 (optional clues + all Trust >= 60); confirm the ending name, summary, and "Your Love Style" result card.
- [ ] **Share / Save Card:** toast confirms the PNG path (`user://result_card.png`) and clipboard summary; the card renders fully (1080x1920).
- [ ] **Wardrobe:** `outfit_debut` equipped by default; `outfit_celestes_coat` unlocks on entering `ch02_n06`; `outfit_gilded_masque` unlocks on entering `ch05_n01`; equipping updates the protagonist portrait.
- [ ] **Bonus & Extras:** with consent `unknown`, tapping a bonus ad opens the consent dialog; `none` blocks ads with an "unavailable" message; `personalized`/`non_personalized` allow the 5-second simulated overlay; cancelling grants nothing; claiming unlocks only the bonus scene / bonus outfits, which can then be read/equipped; no ad button appears anywhere in the story.
- [ ] **Settings:** music/SFX sliders, text speed, text size, auto-advance, timed choices + seconds, feedback, reduce motion, high contrast, haptics, language (English), ad consent, and profile editor all work and persist across relaunch.
- [ ] **Save / Continue / Quit / Resume:** background the app mid-scene and kill it; relaunch; **Continue** restores the current chapter, node, meters, clues, outfits, and music. Title **New Game** after finishing does not erase the collection (endings, Love Lines gallery, bonus unlocks).
- [ ] **Chapter Map / Replay:** completed chapters offer Replay; replaying Chapter 1 ends with a replay result and restores the main run (ending, deductions, snapshots) via **Resume**.
- [ ] **Galleries:** Love Lines gallery shows collected lines with chapter and style; Ending gallery shows found endings and `found / 6`, with locked placeholders for the rest.
- [ ] **Credits & Back navigation:** Credits screen opens and returns; back/close paths autosave; no dead ends or softlocks.
- [ ] **Audio:** music, ambience, and SFX play with no missing cues; volume sliders take effect; no audio glitches on scene transitions.
- [ ] **Stability:** no crashes or script errors in `adb logcat` during the full session; acceptable load times and touch responsiveness on a low/mid-range device.

## E. Signing and Release Build (see `docs/signing-guide.md`)

- [ ] Final package ID applied; no remaining `com.example.pickyourlovelines` in release artifacts.
- [ ] Upload keystore generated offline, backed up, and **not** in the repository.
- [ ] GitHub environment `release` created with required reviewers; secrets set: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
- [ ] `Android Release` export preset added with Gradle build enabled, `export_format=1` (AAB), final package ID, arm64-v8a, launcher icons, and incremented version code/name.
- [ ] Release workflow added (`workflow_dispatch` only, `environment: release`) per `docs/signing-guide.md` Section 6.
- [ ] Signed AAB built in GitHub Actions; `jarsigner -verify` (and optional `apksigner` via bundletool) confirms the upload certificate (not `CN=Android Debug`).
- [ ] AAB artifact downloaded, version code confirmed new, and installed through Play Console internal testing.

## F. Google Play Console Submission

- [ ] App created (name, English, Game, Free); package ID matches the AAB; Play App Signing enrolled.
- [ ] Store listing completed from `docs/store-listing.md`: title, short description (<= 80 chars), full description (<= 4000 chars), What's new, category, contact email, icon 512x512, feature graphic 1024x500, 4-8 phone screenshots (1080x1920).
- [ ] Privacy policy URL live and added to Play Console; `docs/privacy-policy.md` placeholders all replaced.
- [ ] App content: Data Safety, Ads declaration, content rating questionnaire (target Teen), target audience (13+), and other required declarations completed consistently with the shipped build.
- [ ] Ads decision from A5 reflected consistently in the build, the listing, the privacy policy, the Data Safety form, and the Ads declaration.
- [ ] Internal testing track: upload AAB, add testers, run pre-launch report, fix any crashes, accessibility, or layout warnings.
- [ ] Optional closed/open testing completed; production release configured with staged rollout (for example 10% -> 50% -> 100%).
- [ ] Release notes (`What's new`) typed for the version being rolled out.

## G. Post-Release

- [ ] Tag the released commit/version in your source control (no git remote is configured in this workspace; the release owner performs the tag/push).
- [ ] Monitor Play Console vitals (crashes/ANRs) and reviews during staged rollout.
- [ ] Keep the upload keystore and passwords in at least two offline backups; record the Play App Signing certificate.
- [ ] If live ads, analytics, or new permissions are added later, update the privacy policy, Data Safety form, ads declaration, and this checklist before shipping.
- [ ] Archive the debug APK and release AAB CI run URLs below for traceability.

## H. Verification Record (fill in when run remotely)

| Check | Run URL / date | Result | Notes |
| --- | --- | --- | --- |
| CI / `docs-and-data` | [CI run #2](https://github.com/ZAIBITECH12/pick-your-ll/actions/runs/51661421988) - 2026-12-25 (commit `6cec391`) | Success | Docs exist, JSON valid, Node story tests 19/19 pass. |
| CI / `godot-headless-tests` | [CI run #2](https://github.com/ZAIBITECH12/pick-your-ll/actions/runs/51661421988) - 2026-12-25 (commit `6cec391`) | Success | Headless import + GDScript suite: 845 checks, 0 failures. |
| Android Debug APK (`pickyll-debug-apk`) | [Android Debug APK run #2](https://github.com/ZAIBITECH12/pick-your-ll/actions/runs/51661421968) - 2026-12-25 (commit `6cec391`) | Success | Artifact `pickyll-debug-apk` (ID `17798567850`, 34.8 MB zip containing `pickyll-debug.apk`, 35.0 MB): [download artifact](https://github.com/ZAIBITECH12/pick-your-ll/actions/runs/51661421968/artifacts/17798567850). Device smoke test result: |
| Android Release AAB | | | Version code: |
| Play internal testing | | | |
| Production rollout | | | |

## Sign-off

| Role | Name | Date | Signature / approval |
| --- | --- | --- | --- |
| Release owner | | | |
| Content / story owner | | | |
| Legal / privacy reviewer | | | |
