# Pick Your Love Lines — Season 1

A semi-realistic, Teen-rated (13+) romantic mystery visual novel built with **Godot 4.3** in portrait **1080×1920** (safe-area aware on all phones), using a soft midnight-plum, champagne-gold, and blush palette with bundled OFL serif typography.

> **Build policy:** No local Godot builds. All imports, headless GDScript branch tests, Android debug APKs, and signed release AABs are built in **GitHub Actions**.

## What’s New in Season 1

- **Original semi-realistic illustrations (Nano Banana 3, zero web images):**
  - 4 consistent character reference sheets (`docs/art_refs/`): **Maya Bennett** (heroine), **Daniel Brooks** (warm childhood friend), **Julian Vance** (mysterious heir), and **Elena Ortiz** (loyal best friend).
  - 16 compressed RGBA WebP character sprites (`768×1024`, ~43–69 KB each) with transparent backgrounds (`neutral`, `happy`, `sad`, and `blush` variants; dedicated Nano Banana 3 `angry` / `blush` regenerations queued once image quota resets).
  - 8 compressed vertical `1080×1920` RGB WebP backgrounds (~87–186 KB each): harborfront café, gallery exterior, grand gallery, estate conservatory, restoration studio, vault corridor, candlelit balcony finale, and title backdrop.
  - Atmospheric **dark splash screen** (`assets/ui/splash.png`) and **app icons** (`icon.png`, `launcher_192.png`, `adaptive_fg_432.png`, `adaptive_bg_432.png`).
  - All previous code-drawn SVG assets have been removed.
- **Rewritten 3-chapter Season 1 story (adults, Teen 13+):**
  - *Chapter 1: The Night It Vanished* — blackout theft of the Moonlight Locket and hallway cliffhanger.
  - *Chapter 2: Secrets Beneath Glass* — confront both secrets, find the hidden “1998” hinge mark, and receive a midnight summons.
  - *Chapter 3: Midnight at Harborview* — proper Season 1 ending point with a Season 2 teaser cliffhanger!
  - **4 endings:** **E1 Harbor Lights** (Daniel), **E2 Gilded Truth** (Julian), **E3 Her Own Horizon** (Choose Yourself), **E4 Written in Sapphire** (True Balance).
  - **Life pillars tracked & displayed on the keepsake card:** Love, Career, Family, and Friendships.
- **UI & reading upgrades:**
  - Compact single-screen choice buttons with delicate color-coded accent borders (Sweet = blush rose, Bold = champagne gold, Guarded = lavender).
  - Slower default typewriter text (`22` chars/sec) with natural punctuation pauses, readable speed slider (`Slow` / `Relaxed` / `Medium` / `Fast`), and **tap anywhere** on the dialogue box or portrait stage to reveal all text instantly.
  - Bundled **Cormorant Garamond** & **Lora** (SIL OFL 1.1) serif fonts.
  - Smooth background & portrait crossfade transitions (respecting *Reduce Transitions & Motion*).
  - Full Android **safe-area inset** handling for notches, punch-holes, and gesture bars.
- **AdMob safety:** Kept strictly on **official Google AdMob test IDs** (`TEST_MODE = true`, zero live ad SDK/requests) until approved.

## GitHub Actions Workflows

- `.github/workflows/ci.yml` — Docs/JSON checks, Node story tests (all branches + 300 random runs), Godot 4.3 headless import + GDScript test suite.
- `.github/workflows/android-debug.yml` — Builds and uploads artifact `pickyll-debug-apk`.
- `.github/workflows/android-release.yml` — Manual `workflow_dispatch` signed AAB workflow using GitHub Environment `release` secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`).
