# Pick Your Love Lines — Credits & Asset Licenses

**Status:** Season 1 Upgrade Complete (v1.0.0) — awaiting user art approval before store release.
**Last updated:** 2026-12-25

| Ref | Asset / category | Files in repo | Source / creator | License / rights basis | Status |
| --- | --- | --- | --- | --- | --- |
| **A01** | Story, characters & localization | `story/story.json` (3 chapters, 111 nodes), `story/locales/en.json` (395 keys), `story/deductions.json`, `story/outfits.json`, `story/endings.json`, `story/bonus.json`, `story/timed.json` | Original writing generated via `tools/_build_season1.mjs` | Original project content | FINAL |
| **A02** | Character reference sheets (4) | `docs/art_refs/{maya,daniel,julian,elena}_reference_sheet.jpg` (excluded from APK via `.gdignore`) | Generated exclusively with Nano Banana 3 (`gemini-nano-banana-3`) — no web images | Project-generated original illustrations | IN REVIEW (user art approval) |
| **A03** | Character expression sprites (16 WebP RGBA) | `assets/characters/{maya,daniel,julian,elena}_{neutral,happy,sad,blush}.webp` | Extracted & compressed from the 4 Nano Banana 3 reference sheets via `tools/polish_art.py` (`neutral`, `happy`, `sad` distinct painted expressions; `blush` subtle tint variant; `angry` queued pending Nano Banana 3 quota reset) | Project-generated original illustrations | IN REVIEW (user art approval) |
| **A04** | Backgrounds (8 WebP RGB) | `assets/backgrounds/{bg_title,bg_gallery_exterior,bg_grand_gallery,bg_harbor_cafe,bg_estate_conservatory,bg_restoration_studio,bg_vault_corridor,bg_balcony_finale}.webp` | Generated exclusively with Nano Banana 3 (`gemini-nano-banana-3`) — no web images | Project-generated original illustrations | IN REVIEW (user art approval) |
| **A05** | Dark splash screen & app icons | `assets/ui/splash.png`, `icon.png`, `assets/ui/launcher_192.png`, `assets/ui/adaptive_fg_432.png`, `assets/ui/adaptive_bg_432.png` | Composited exclusively from our Nano Banana 3 gallery/balcony/Maya artwork + Cormorant Garamond serif typography (zero code-drawn shapes, zero web images) | Project-generated original artwork | IN REVIEW (user art approval) |
| **A06** | Typography | `assets/fonts/CormorantGaramond.ttf`, `assets/fonts/Lora.ttf` | Google Fonts (Catharsis Fonts / Cyreal) | **SIL Open Font License 1.1** (`CormorantGaramond_OFL.txt`, `Lora_OFL.txt` included in `assets/fonts/`) | FINAL — OFL 1.1 |
| **A07** | Audio (music, ambience, SFX) | `assets/audio/*.wav` (7 music cues, 2 ambience beds, 28 SFX) | Original procedurally synthesized audio (`tools/_build_audio.py`) | Original project audio | FINAL |
| **A08** | Game engine | Godot 4.3-stable (supplied by GitHub Actions at export time) | Godot Engine contributors | **MIT License** | DEPENDENCY — MIT |
| **A09** | Ads | `scripts/ads_service.gd` | Official Google AdMob **test IDs only** (`TEST_MODE = true`). No live ad SDK bundled. | Test mode only until user approval | TEST MODE |

*No images were downloaded from the web. All old code-drawn SVG assets have been removed.*
