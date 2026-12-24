# Pick Your Love Lines

An original, Teen-rated (13+) romantic mystery visual novel for Android, built with **Godot 4.3** in portrait **1080×1920** with a burgundy / black / gold art direction.

> **Release status:** The game is implemented and runnable in this repository. The final Android package ID is **pending user confirmation**; `com.example.pickyourlovelines` is the development placeholder and must be replaced with an ID ending in `.pickyourlovelines` before release. See `docs/release-checklist.md` for the remaining release-owner actions.

---

## What Is in the Game

- **8 chapters**, 137 story nodes, and **541 localization keys** of original story and UI text stored in keyed JSON.
- **18 clues** (13 critical, 5 optional), **4 Evidence Board deductions** (`D1`–`D4`), and **6 endings** (`E1`–`E6`), all completable with **zero ads**.
- **21 typed Love Line choices** across seven chapters (Sweet / Bold / Mysterious) that shape your Love Style (Triple Threat, Open Heart, Fearless Flame, Quiet Observer), your signature line, and a shareable **1080×1920 "Your Love Style" result card** (PNG saved to `user://result_card.png` plus a clipboard summary).
- **Four adult characters:** Wren Okafor, Theo Calloway, Dahlia Reyes (romance routes) and Milo Quintero (platonic friendship route).
- **Character creator** (name, pronouns, layered avatar options), **5 outfits** (3 unlocked through play, 2 optional bonus outfits), Case File, Bonds, Wardrobe, Chapter Map with replay, Love Lines and Ending galleries, and a bonus scene.
- **Optional timed choice** (off by default), autosave, text speed/size, auto-advance, music/SFX sliders, reduce motion, high contrast, haptics, and feedback toggles.
- **Optional rewarded ads only:** simulated in **test mode** with Google AdMob's official test IDs; they unlock bonus extras only, are never shown mid-dialogue, and require a consent choice (`unknown` / `personalized` / `non_personalized` / `none`). No ad SDK or network requests are bundled in this build.
- **Original assets only:** clean-silhouette SVG art (9 backgrounds, 32 NPC expression portraits, 5 protagonist outfit illustrations, app icon) and 37 procedurally synthesized WAV audio files (7 music cues, 2 ambience beds, 28 SFX). Registered in `CREDITS.md`.

## Repository Layout

| Path | Contents |
| --- | --- |
| `project.godot`, `export_presets.cfg` | Godot 4.3 project (main scene `res://scenes/main.tscn`, autoloads `GameState` and `StoryEngine`) and the `Android Debug` export preset. |
| `scripts/` | `main.gd` (all screens), `story_engine.gd` (data-driven runner), `game_state.gd` (state/save/style math), `ads_service.gd`, `audio_manager.gd`, `result_card.gd`, `creator_preview.gd`, plus the earlier scaffold screens (`main_menu.gd`, `story_screen.gd`, `settings.gd`). |
| `scenes/` | `main.tscn` (shipped entry scene) and the earlier scaffold scenes (`main_menu.tscn`, `story_screen.tscn`, `settings.tscn`). |
| `story/` | Canonical story and auxiliary data: `story.json`, `locales/en.json`, `deductions.json`, `outfits.json`, `timed.json`, `bonus.json`, `endings.json`, plus `sample-chapter.json`. |
| `schema/` | `story.schema.json` (story data schema). |
| `assets/` | `backgrounds/` (9 SVGs), `characters/` (32 NPC portraits + 5 protagonist outfits), `audio/` (37 WAVs), `theme.tres`; the app icon is `icon.svg`. |
| `data/chapters/` | `chapter1.json` — an earlier Chapter 1 fixture for the scaffold API; the shipped game loads `story/`. |
| `tools/` | Story/aux/asset/audio generators (`_build_story.mjs`, `_build_aux.mjs`, `_build_assets.mjs`, `_build_audio.py`). |
| `tests/` | `story.test.mjs` (19 Node tests: schema, references, reachability, clues, deductions, endings, boundaries, randomized playthroughs), `mini-schema.mjs`, and `run_tests.gd` (headless Godot suite: script compilation, assets/keys, deduction rules, all endings, manual D4 gate, save/load, Love Style math, ads/consent/bonus rules, replay). |
| `.github/workflows/` | `ci.yml` (docs/JSON checks, Node tests, Godot 4 headless tests) and `android-debug.yml` (CI-only Android debug APK build). |
| `docs/` | Design, outline, characters, Love Lines, schema guide, clue matrix, asset needs, repo audit, Phase 1 review, and the Phase 4 release docs below. |
| `CREDITS.md` | Authoritative asset and license register. |

## Running and Testing

**No local builds, exports, or SDK installs are required (or were used) for this workspace.** Full builds run in GitHub Actions.

If you have Godot 4.3 locally and want to play:

```bash
godot --path .            # or open project.godot in the Godot 4.3 editor and press Play
```

Automated checks:

```bash
node --test tests/story.test.mjs                 # 19 Node story/engine tests (no dependencies)
node tools/_build_aux.mjs                         # regenerates auxiliary data + locale catalog; idempotent
godot --headless --path . --import                # import project resources
godot --headless --path . --script tests/run_tests.gd   # headless GDScript test suite
```

CI (`.github/workflows/ci.yml`) runs the documentation/JSON checks, the Node tests, and the Godot headless suite on every push and pull request. `.github/workflows/android-debug.yml` builds a debug APK on push to `main` or manual dispatch and uploads artifact **`pickyll-debug-apk`** (`build/pickyll-debug.apk`). Use the debug APK for smoke testing only; it is not signed for Google Play.

## Ads, Consent, and Privacy (Current Build)

- Ads are **optional rewarded overlays only**, opened from **Bonus & Extras**; there are no interstitials, banners, or story-screen ads.
- Rewards are cosmetic/extras only: one bonus scene and two bonus outfits. They never grant clues, deductions, meters, Love Lines, or endings.
- The build is in **test mode**: `scripts/ads_service.gd` references only Google AdMob's official test IDs and simulates the ad locally — no live ad requests, no ad SDK, no network calls.
- Consent is stored locally (`unknown` by default; `personalized` / `non_personalized` / `none`). `none` blocks ads and the full game remains playable. Consent can be changed in Settings and Bonus & Extras.
- No account, analytics, or crash reporting. On-device saves live in Godot's user data folder (`user://`). Full details: `docs/privacy-policy.md`.

## Release Documentation

| Document | Purpose |
| --- | --- |
| `docs/privacy-policy.md` | Privacy policy draft (data stored on device, ads/consent/test mode, children's privacy, Data Safety mapping, pre-publication checklist). Bracketed legal-entity/URL placeholders must be filled before publishing. |
| `docs/store-listing.md` | Google Play listing copy (short + full description), category, content-rating guidance, graphics/screenshot checklist, ads/Data Safety declarations. |
| `docs/release-checklist.md` | End-to-end release gate: owner decisions, repo-verifiable compliance, CI checks, manual device smoke test, signing, Play Console submission, post-release. |
| `docs/signing-guide.md` | Upload keystore creation, GitHub Secrets, Godot release environment variables, `Android Release` AAB preset, sample release workflow, artifact verification, Play Console setup. |

### Known Open Items Before Store Submission

1. **Final package ID** — confirm an ID ending in `.pickyourlovelines` and replace `com.example.pickyourlovelines` everywhere before any Play upload.
2. **Remote verification** — run the workflows in GitHub Actions and smoke-test the debug APK on a device (Godot tests and the APK build have not been executed from this workspace).
3. **Live-ads decision** — v1.0.0 currently ships with test-mode rewarded overlays only; either keep that (and declare it accordingly) or complete the live ad SDK/UMP integration steps in `docs/privacy-policy.md` Section 4.3 first.
4. **Store assets and launcher icons** — capture 4–8 screenshots and a feature graphic from the real build; configure Android launcher icons in the export preset; export the 512×512 store icon.
5. **Signing and Play Console** — create the upload keystore, configure the four `ANDROID_*` GitHub secrets in a protected `release` environment, add the `Android Release` AAB preset/workflow, and complete Play Console declarations.
6. **Bracketed legal placeholders** — studio legal name/address, privacy email, policy URL, support email.
