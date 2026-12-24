# Privacy Policy - Pick Your Love Lines

**Status:** Draft for legal review and publication. **This document has not been published yet.**
**Applies to:** Pick Your Love Lines v1.0.0 (Android), package ID placeholder `com.example.pickyourlovelines` (final ID pending).
**Effective date:** `[EFFECTIVE DATE - to be filled before publishing]`
**App publisher:** `[STUDIO / DEVELOPER LEGAL NAME]`, `[STUDIO ADDRESS]`
**Privacy contact:** `[PRIVACY EMAIL ADDRESS]`

> **Important - what the current build does.** The build in this repository does **not** include
> the Google Mobile Ads SDK, any analytics SDK, any crash-reporting SDK, any account system, or
> any server backend. The only "ads" in this build are **simulated rewarded-ad overlays** that
> run locally in **test mode** using Google AdMob's official **test** IDs. They make **no live ad
> requests** and send **no data** anywhere. The sections marked **"If live ads are enabled"**
> describe what must be added to this policy, the app, and the store listing before real ads
> are ever turned on.

---

## 1. Summary

| Question | Answer for the current build (v1.0.0, test-mode ads) |
| --- | --- |
| Do you create an account? | No. |
| Is personal data sent off the device? | **No.** The app makes no network requests and bundles no ad, analytics, or crash-reporting SDK. |
| What is stored? | Only on-device game data: your creator profile, story progress, clues, endings, outfits, settings, ad-consent choice, and an optional result-card image you create. |
| Is data sold or shared? | **No.** No data is sold, shared, or disclosed to third parties. |
| Are ads shown? | Only optional, simulated rewarded ads in **test mode** (no live ads, no data collection). They are never shown mid-story. |
| Can I play without ads? | **Yes.** All eight chapters, all clues, all Love Lines, and all six endings are completable with zero ads, including with consent set to "No ads". |
| Are purchases supported? | No in-app purchases. |
| Is the app for children? | No. It is targeted to a **Teen (13+)** audience; all characters are adults. |

---

## 2. Data Stored on Your Device Only

The following information is saved locally in the app's private storage on your device (in the Godot user data folder, normally `user://savegame.json`). It is not uploaded, backed up to a server, or shared.

- **Creator profile:** the display name you type, chosen pronouns, and appearance options (skin tone, face, eyes, hair, and accessory choices).
- **Story progress and game state:** current chapter and scene, clues collected, deductions solved, memory flags, relationship meters, Love Line choices, unlocked outfits and bonus content, completed chapters, replay snapshots, and endings reached.
- **Preferences:** music and sound-effect volume, text speed, text size, auto-advance, timed-choice settings, feedback, reduce-motion, high-contrast, haptics, and language.
- **Ad-consent choice:** one of `unknown`, `personalized`, `non-personalized`, or `none` (see Section 4). The default is `unknown`.
- **Result card (optional):** if you tap **Share / Save Card** on an ending screen, the app saves a 1080x1920 PNG image to its private app storage (`user://result_card.png`) and copies a short text summary to the system clipboard.

You can delete all of this data at any time by clearing the app's storage or uninstalling the app. The app has no account and keeps no server-side copy.

## 3. Data We Do Not Collect in the Current Build

- No name, email address, phone number, postal address, or account identifiers (the creator name you enter never leaves your device).
- No precise or approximate location.
- No contacts, calendar, photos, camera, microphone, or health data.
- No device identifiers used for advertising, no advertising ID access, and no analytics or crash logs.
- No network requests at all; no data is transmitted or "shared" as defined by Google Play's Data Safety section.
- No payment or purchase data.

The app does not ask for Android runtime permissions. If a future build changes this, the permission list and this policy will be updated before release.

## 4. Ads, Consent, and Test Mode

### 4.1 Current build: simulated test-mode rewarded ads

- Ads are **optional**, shown only from the **Bonus & Extras** screen (bonus outfits and one bonus scene), and never appear during story dialogue or as interstitials.
- The app shows a **consent dialog** before any simulated rewarded ad can be started. The choice is stored on your device and can be changed at any time in **Settings > Ad consent** or **Bonus & Extras**.
- The simulated overlay is a local five-second countdown; no ad network is contacted.
- The test identifiers configured in `scripts/ads_service.gd` are Google AdMob's official **test** IDs: app ID `ca-app-pub-3940256099942544~3347511713` and rewarded unit ID `ca-app-pub-3940256099942544/5224354917`. These IDs are for testing only and must never be used for live ads.
- The three bonus rewards (one bonus scene and two bonus outfits) are optional cosmetics/extras. They do not affect the story, clues, deductions, Love Lines, or any of the six endings, and no ad is required to finish the game.

### 4.2 What each consent choice means

| Stored choice | Simulated rewarded ads | Live ads (future, if enabled) |
| --- | --- | --- |
| `unknown` (default) | Blocked. Tapping an ad button opens the consent dialog first. | Blocked until you choose. |
| `personalized` | Allowed (test mode, no data sent). | Would allow personalized ads through Google's SDK, subject to Google's consent requirements. |
| `non_personalized` | Allowed (test mode, no data sent). | Would allow only non-personalized ads. |
| `none` | Blocked. The game is fully playable without ads. | Blocked; no ad SDK request would be made. |

### 4.3 If live ads are enabled in a future release

Live ads are **not enabled** in this version. Before live ads may ship, the release owner must:

1. Integrate the Google Mobile Ads SDK (and a Google-certified consent management platform such as Google's UMP SDK) and replace the test IDs with production IDs.
2. Update this policy to describe the data Google's ad SDK may collect and share (for example, advertising ID, IP address, approximate location derived from IP, ad interaction and diagnostic data), the purposes (advertising, analytics, fraud prevention), and the legal bases and opt-out rights that apply.
3. Complete Google Play's **Data Safety** form and **Ads** declaration consistently with the live SDK behavior, and mark the app as containing ads in the store listing.
4. Re-check the consent dialog so that no ad request is made before valid consent in every region where required.
5. Keep the no-ads path intact: all story content and all six endings must remain completable with consent set to `none`.

Google's own privacy policy: https://policies.google.com/privacy

## 5. Sharing and the System Clipboard

On an ending screen, tapping **Share / Save Card** creates the result-card PNG described above and copies a short summary of your Love Style and ending to the system clipboard. This happens only when you tap the button. The app does not automatically upload the image or text; it simply makes them available to apps you choose to paste or share into. Clipboard contents are controlled by your device and the apps you use.

## 6. Children's Privacy

Pick Your Love Lines is a Teen-rated romantic mystery visual novel intended for players aged 13 and older. It is not directed to children under 13, and we do not knowingly collect personal information from children. All characters are adults and the story contains no explicit content. Because the current build collects no personal data at all, it does not knowingly process children's data. If you believe a child has provided information to us, contact `[PRIVACY EMAIL ADDRESS]` and we will address it; if live ads are ever added, the app will be configured to comply with applicable children's privacy rules (for example, Google's Families policy and applicable COPPA/GDPR-K requirements) or will not be offered to children.

## 7. Data Retention and Deletion

- On-device data remains until you clear the app's storage or uninstall the app.
- In-app, you can create a new game (which resets the current run), edit your profile, or change your ad-consent choice at any time.
- We hold no server-side data, so there is nothing for us to delete remotely.
- To request information about this policy, contact `[PRIVACY EMAIL ADDRESS]`.

## 8. Security

Game data is stored in the app's private sandboxed storage. No personal data is transmitted, so there is no data in transit or at rest on our systems. No method of storage is perfectly secure; keep your device protected with a lock screen and up-to-date software.

## 9. International Users

Because the current build does not transmit data, no international transfer of personal data occurs. If live ads are enabled, Google's global infrastructure may process data in other countries; the updated policy and Data Safety disclosure will describe the safeguards used.

## 10. Third-Party Components

- **Godot Engine** (MIT License) - game engine. No telemetry or data collection is enabled.
- **Google AdMob** - not included in the current build. Only official test identifiers are referenced by the local test-mode overlay. If the live SDK is added, Google's privacy policy and data-processing terms will apply.
- All art, music, ambience, sound effects, story, characters, and UI are original project work (see `CREDITS.md`). No third-party analytics or social SDKs are bundled.

## 11. Changes to This Policy

We may update this policy when the app changes (for example, if live ads, analytics, or online features are added). The updated policy will be posted at `[PRIVACY POLICY URL]` with a new effective date, and material changes will be reflected in the app and store listing before the change ships.

## 12. Contact

`[STUDIO / DEVELOPER LEGAL NAME]`
`[STUDIO ADDRESS]`
Email: `[PRIVACY EMAIL ADDRESS]`
Privacy policy URL: `[PRIVACY POLICY URL - host this document at a public HTTPS URL before Play submission]`

---

## Appendix A - Google Play Data Safety mapping (for the release owner)

| Data Safety question | Current build (test-mode ads) | If live ads are enabled |
| --- | --- | --- |
| Does your app collect or share required user data types? | No | Likely yes (e.g., device or other IDs, approximate location, app interactions) - confirm against the live SDK and complete the form truthfully |
| Is all data encrypted in transit? | Not applicable - no data leaves the device | Confirm SDK behavior |
| Do you provide a way to request data deletion? | Not applicable - no server-side data | Provide an ad/privacy request contact |
| Data used for advertising or marketing? | No | Yes (if live ads) |
| Data used for analytics? | No | Depends on SDK configuration |
| Data sold to third parties? | No | Must not be sold; declare sharing accurately per Google's definitions |
| Ads declaration | Contains ads (optional rewarded ads in test mode in this build; no live ads served) | Contains ads |
| Target audience | 13+ / Teen | 13+ / Teen |
| In-app purchases | None | None (unless added later) |
| Account creation | None | None |

## Appendix B - Pre-publication checklist for this policy

- [ ] Replace every bracketed placeholder (effective date, legal entity, address, email, URL).
- [ ] Have the policy reviewed against the laws of the markets where the app is distributed.
- [ ] Host the final policy at a public HTTPS URL reachable without login, and put that URL in the Play Console listing.
- [ ] Confirm the release build contains no live ad SDK or network calls (current test-mode build) **or** complete Section 4.3 before enabling live ads.
- [ ] Verify the Android manifest permissions of the final AAB (for example with `aapt2 dump permissions` / `apkanalyzer`) and update Sections 2-4 if anything differs.
- [ ] Make sure the Play Console Data Safety answers and Ads declaration match the final build.
- [ ] Keep this file and `docs/store-listing.md` / `docs/release-checklist.md` in sync with the shipped version.
