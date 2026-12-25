# Google Play Store Listing — Pick Your Love Lines

**Status:** Draft release copy prepared for Season 1 (v1.0.0). Replace bracketed placeholders and confirm final package ID (`com.<studio>.pickyourlovelines`) before publishing.

---

## App Identity

| Field | Value |
| --- | --- |
| Title (max 30 chars) | **Pick Your Love Lines** |
| Package ID | `com.example.pickyourlovelines` *(placeholder — replace before Play upload)* |
| Version | `1.0.0` (version code `1`) |
| Category | Games > Adventure / Simulation |
| Price | Free (no in-app purchases) |
| Content Rating | Teen (13+) — adult cast, PG-13 romance |
| Ads | Optional rewarded ads only (currently **test mode**, official AdMob test IDs) |
| Languages | English (`en`) |
| Orientation | Portrait (`1080×1920` reference, safe-area aware) |

## Short Description (78 / 80 chars)

> A stolen heirloom. Two secrets. Four endings. Choose your love — or yourself.

## Full Description

> **One rainy homecoming. One stolen necklace. Every choice writes the life you lead.**
>
> Returning to Harborview for your grandmother’s gallery reopening, you’re caught between two men — and a secret buried for ten years. When the chandeliers snap out and the priceless *Moonlight Locket* vanishes from beneath glass, everyone you care about seems to be hiding something.
>
> **Pick Your Love Lines** is a semi-realistic, Teen-rated romantic mystery visual novel where your heart — and your future — belong completely to you.
>
> **TWO LOVE INTERESTS, TWO SECRETS**
> - **Daniel Brooks** — Your warm childhood friend who stayed behind in Harborview, running a cozy harborfront café and quietly shielding your family from a hidden debt.
> - **Julian Vance** — The guarded, magnetic heir to the Vance Foundation, whose polished calm hides a replica necklace and a decade-old family pact.
> - **Elena Ortiz** — Your loyal best friend and assistant curator, always in your corner (platonic friendship route).
>
> **SEASON 1: THREE STRONG CHAPTERS + CLIFFHANGERS**
> - *Chapter 1: The Night It Vanished* — Warm reunions, charged glances, a blackout theft, and a chilling text message.
> - *Chapter 2: Secrets Beneath Glass* — Confront both secrets, uncover the hidden “1998” hinge mark, and receive a midnight summons.
> - *Chapter 3: Midnight at Harborview* — Decide your career, your family, your friendships, and who holds your heart — leading into a Season 2 teaser cliffhanger.
>
> **YOUR CHOICES SHAPE YOUR WHOLE LIFE**
> - Choose **Love** (Daniel or Julian), **Choose Yourself** (*Her Own Horizon*), or unlock the **True Balance Ending** (*Written in Sapphire*).
> - Shape your **Career** (Paris fellowship, family gallery, or independent studio), **Family**, and **Friendships**.
> - Enjoy semi-realistic painted illustrations, elegant serif typography, soft romantic colors, smooth transitions, customizable typewriter speed, tap-to-reveal dialogue, and full safe-area support on every phone.
> - Save and share a personalized **Season 1 Keepsake Card**.
>
> **FAIR, RESPECTFUL & TEEN-RATED**
> - All 3 chapters and all 4 endings are **100% playable with zero ads**.
> - Optional rewarded previews unlock bonus epilogue notes only — never mid-story interruptions.
> - Adult characters, emotional storytelling, no explicit content.

## Release Notes (1.0.0)

> Welcome to Season 1 of Pick Your Love Lines! Experience 3 illustrated chapters with cliffhangers, uncover the mystery of the stolen Moonlight Locket, shape your career, family, friendships, and romance, and unlock all 4 Season 1 endings.

## Pre-Submission Checklist

- [ ] Approve final Nano Banana 3 art (including optional `angry` and dedicated `blush` expressions once quota resets).
- [ ] Replace `com.example.pickyourlovelines` with final package ID ending in `.pickyourlovelines`.
- [ ] Fill `[DEVELOPER NAME]`, `[SUPPORT EMAIL]`, and `[PRIVACY POLICY URL]`.
- [ ] Capture 4–8 final 1080×1920 screenshots and a 1024×500 feature graphic from the real APK.
- [ ] Confirm whether to ship with test-mode ads or integrate live AdMob/UMP IDs after approval.
- [ ] Create upload keystore and configure the 4 `ANDROID_*` secrets in GitHub Environment `release`, then run `.github/workflows/android-release.yml`.
