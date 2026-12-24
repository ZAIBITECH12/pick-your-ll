# Release Signing Guide - Pick Your Love Lines

**Status:** Release process documentation. No release keystore exists in this repository, and no secrets are stored here. This guide explains how to create the upload keystore, store it in GitHub Secrets, and export a signed Android App Bundle (AAB) from GitHub Actions for Google Play.

> **Never commit** a `.keystore`, `.jks`, `local.properties`, a password, a base64-encoded keystore, or a GitHub secret value to this repository. `.gitignore` already excludes `*.keystore`, `*.jks`, `local.properties`, `build/`, `*.apk`, `*.aab`, `*.pck`, `android/build/`, and `android/.gradle/`.

---

## 1. Current Signing State in This Repository

| Item | Current state |
| --- | --- |
| Android export presets | One preset: **Android Debug** (`export_presets.cfg`, `[preset.0]`). APK format, arm64-v8a only, signed with a debug keystore. |
| Package ID | Placeholder `com.example.pickyourlovelines` in `project.godot` (`config/package_name`) and `export_presets.cfg` (`package/unique_name`). **Pending user confirmation; must end in `.pickyourlovelines`.** |
| Debug CI build | `.github/workflows/android-debug.yml` runs on push to `main` or manual dispatch. It creates a throwaway Android debug keystore in the runner (`~/.android/debug.keystore`), writes Godot's `editor_settings-4.3.tres` with the SDK/JDK paths, imports the project, exports with `godot --headless --export-debug "Android Debug" build/pickyll-debug.apk`, and uploads the artifact `pickyll-debug-apk` (`build/pickyll-debug.apk`). The workflow passes the output path on the command line, which overrides `export_path` in the preset. |
| Release preset / release workflow | **Not yet added.** Add them only after the final package ID and upload keystore are approved (samples below). |
| Secrets configured | None in the repository. Configure them in GitHub as described in Section 3. |
| Ads | Test-mode only (official AdMob test IDs). No live ad SDK is bundled. |

The debug APK is for internal smoke testing only. Google Play rejects APKs/AABs signed with the Android debug keystore.

## 2. Step 0 - Confirm the Final Package ID

Before generating any release artifact, get the user's confirmed application ID. It **must end in `.pickyourlovelines`** (for example `com.yourstudio.pickyourlovelines`). `com.example.pickyourlovelines` is only a development placeholder.

When the final ID is confirmed, update all of these together:

1. `project.godot` -> `[application] config/package_name="<final.id>.pickyourlovelines"`.
2. `export_presets.cfg` -> `package/unique_name="<final.id>.pickyourlovelines"` in every Android preset (debug and release).
3. The release workflow / signing docs (this file, `docs/release-checklist.md`, `docs/store-listing.md`, `docs/privacy-policy.md`).
4. Google Play Console: the application ID is permanent once the first AAB is uploaded.
5. If live ads are enabled later: register a matching AdMob app for this package ID plus the release signing certificate fingerprint.

Changing the package ID later creates a different app for Android and Google Play. Confirm it first.

## 3. Step 1 - Create the Upload Keystore (once, offline)

Google Play with **Play App Signing** uses two keys:

- **App signing key** - generated and held by Google Play; it signs the artifacts users download.
- **Upload key** - held by the release owner; it signs each AAB you upload to Play. This is the keystore below.

Create the upload keystore on a trusted offline machine with a JDK (17 recommended). Use a strong random password and keep the keystore password and key password **the same** - Godot's release export uses one password for both.

```bash
keytool -genkeypair -v \
  -keystore pick-your-love-lines-upload.jks \
  -alias pickyll-upload \
  -keyalg RSA -keysize 4096 -validity 10000 \
  -storetype PKCS12 \
  -storepass "<STRONG_PASSWORD>" -keypass "<STRONG_PASSWORD>" \
  -dname "CN=<Your Name or Studio>, OU=Mobile, O=<Studio Legal Name>, L=<City>, ST=<State/Region>, C=<Country Code>"
```

Notes:

- Use a `.jks` or `.keystore` file stored **outside** the repository (for example a password manager plus two offline encrypted backups).
- If you lose the upload keystore or its password, you can request an **upload key reset** in Play Console (Play App Signing), which takes several days. Without Play App Signing, losing the keystore means you can never update the app. Enroll in Play App Signing.
- Never reuse the Android debug keystore (`~/.android/debug.keystore`, password `android`) for release.
- Inspect the result without printing the password: `keytool -list -v -keystore pick-your-love-lines-upload.jks -alias pickyll-upload`.

## 4. Step 2 - Store the Keystore in GitHub Secrets

Add these repository or environment secrets (Settings > Environments > **release** is recommended so the secrets are only available to jobs that require reviewer approval):

| Secret name | Value | How to produce it |
| --- | --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64 text of the upload keystore file | See commands below. |
| `ANDROID_KEYSTORE_PASSWORD` | The keystore/store password | From your password manager. |
| `ANDROID_KEY_ALIAS` | The key alias (for example `pickyll-upload`) | Chosen when creating the keystore. |
| `ANDROID_KEY_PASSWORD` | The key password (same as `ANDROID_KEYSTORE_PASSWORD` in the command above) | From your password manager. |

Base64 encoding:

```powershell
# Windows PowerShell: write single-line base64 without a trailing newline
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\keys\pick-your-love-lines-upload.jks")) | Set-Content -NoNewline -Encoding ascii .\upload.keystore.b64
```

```bash
# Linux / macOS
base64 -w0 pick-your-love-lines-upload.jks > upload.keystore.b64
```

Add the secrets with the GitHub CLI (`gh`) or the GitHub web UI, then delete `upload.keystore.b64` from your machine:

```bash
gh secret set ANDROID_KEYSTORE_BASE64 --env release < upload.keystore.b64
gh secret set ANDROID_KEYSTORE_PASSWORD --env release
gh secret set ANDROID_KEY_ALIAS --env release
gh secret set ANDROID_KEY_PASSWORD --env release
rm upload.keystore.b64
```

Security rules:

- Do not print secrets, decoded keystores, or `keytool` output containing passwords in workflow logs.
- Do not upload the keystore as a workflow artifact.
- Fork pull requests do not receive repository secrets; do not change the workflow to run on `pull_request_target` with secrets exposed.
- Set the `release` environment to require manual approval, and prefer pinning third-party actions to full commit SHAs before production use.
- If a keystore or password leaks, reset the upload key in Play Console and rotate the GitHub secrets immediately.

## 5. Step 3 - Add an Android Release Preset (AAB)

The release build must be an **AAB for Google Play** and must use the **Gradle build** path, because Godot's prebuilt export template produces APKs only.

1. Install the Android build template for the project (it lands in `android/build/`, which is gitignored) using the Godot editor (**Project > Install Android Build Template...**) or headlessly in CI:
   `godot --headless --path . --install-android-build-template` (confirm the flag in `godot --help` for your pinned Godot version; the debug workflow does not need it because it uses `use_gradle_build=false`).
2. Add a second preset to `export_presets.cfg` (e.g. `name="Android Release"`) that copies the Android Debug preset and changes these keys:

| Option | Release value | Why |
| --- | --- | --- |
| `name` | `"Android Release"` | Preset name used by `--export-release`. |
| `gradle_build/use_gradle_build` | `true` | Required for AAB and Play-compliant builds. |
| `gradle_build/export_format` | `1` (AAB) | `0` = APK, `1` = AAB. |
| `gradle_build/android_source_template` | `""` | Use the installed template in `android/build/`. |
| `gradle_build/min_sdk` / `gradle_build/target_sdk` | Check current Play requirement | See Section 8. |
| `architectures/arm64-v8a` | `true` | Keep 64-bit ARM; add other ABIs only if needed. |
| `package/unique_name` | Final package ID ending in `.pickyourlovelines` | Must match Play Console. |
| `package/signed` | `true` | Requires release keystore credentials. |
| `keystore/release`, `keystore/release_user`, `keystore/release_password` | Leave empty (or omit) | Godot falls back to the environment variables below, so no key material enters the repo. |
| `version/code` / `version/name` | Increment for every Play upload | Play rejects a reused version code. |
| `export_path` | `build/pick-your-love-lines-release.aab` | Artifact path (the workflow also passes the path explicitly). |
| `launcher_icons/*` | Set final launcher icons before release | The current preset leaves these empty; configure them so the store icon matches the APK icon. |

Godot's documented environment overrides for release credentials (the release password must match the keystore/key password):

| Export option | Environment variable |
| --- | --- |
| Release keystore path | `GODOT_ANDROID_KEYSTORE_RELEASE_PATH` |
| Release keystore user (alias) | `GODOT_ANDROID_KEYSTORE_RELEASE_USER` |
| Release keystore password | `GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD` |

Use an **absolute path** for `GODOT_ANDROID_KEYSTORE_RELEASE_PATH`; Godot does not expand `~`.

## 6. Step 4 - Release Workflow (sample)

The debug workflow (`.github/workflows/android-debug.yml`) remains the source of truth for internal debug APKs. Once the final package ID and secrets exist, add a separate, manually dispatched release workflow such as `.github/workflows/android-release.yml`:

```yaml
name: Android Release AAB

on:
  workflow_dispatch:
    inputs:
      version_name:
        description: "Release version name (e.g. 1.0.0)"
        required: true
        default: "1.0.0"

permissions:
  contents: read

concurrency:
  group: android-release
  cancel-in-progress: false

env:
  GODOT_VERSION: 4.3-stable
  GODOT_TEMPLATE_VERSION: 4.3.stable
  EXPORT_PRESET: Android Release
  AAB_PATH: build/pick-your-love-lines-release.aab

jobs:
  android-release:
    name: Export signed release AAB
    runs-on: ubuntu-latest
    timeout-minutes: 45
    environment: release   # requires reviewer approval; holds the four secrets
    steps:
      - uses: actions/checkout@v7

      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: "17"

      - uses: android-actions/setup-android@v4
        with:
          packages: "platform-tools build-tools;34.0.0 platforms;android-34"
          accept-android-sdk-licenses: "true"

      - name: Verify release secrets are configured
        shell: bash
        env:
          KEYSTORE_B64: ${{ secrets.ANDROID_KEYSTORE_BASE64 }}
          KEYSTORE_PASSWORD: ${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
          KEY_ALIAS: ${{ secrets.ANDROID_KEY_ALIAS }}
          KEY_PASSWORD: ${{ secrets.ANDROID_KEY_PASSWORD }}
        run: |
          set -euo pipefail
          test -n "$KEYSTORE_B64" && test -n "$KEYSTORE_PASSWORD" && test -n "$KEY_ALIAS" && test -n "$KEY_PASSWORD"
          echo "Release secrets are present."

      - name: Install Godot 4 and export templates
        shell: bash
        run: |
          set -euo pipefail
          GODOT_ZIP="$RUNNER_TEMP/godot.zip"
          GODOT_DIR="$RUNNER_TEMP/godot"
          mkdir -p "$GODOT_DIR"
          curl -fsSL -o "$GODOT_ZIP" \
            "https://github.com/godotengine/godot/releases/download/${GODOT_VERSION}/Godot_v${GODOT_VERSION}_linux.x86_64.zip"
          unzip -q -o "$GODOT_ZIP" -d "$GODOT_DIR"
          sudo install -m 0755 "$GODOT_DIR/Godot_v${GODOT_VERSION}_linux.x86_64" /usr/local/bin/godot
          TEMPLATE_ARCHIVE="$RUNNER_TEMP/export_templates.tpz"
          TEMPLATE_UNPACK="$RUNNER_TEMP/export_templates"
          TEMPLATE_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/godot/export_templates/${GODOT_TEMPLATE_VERSION}"
          mkdir -p "$TEMPLATE_DIR" "$TEMPLATE_UNPACK"
          curl -fsSL -o "$TEMPLATE_ARCHIVE" \
            "https://github.com/godotengine/godot/releases/download/${GODOT_VERSION}/Godot_v${GODOT_VERSION}_export_templates.tpz"
          unzip -q -o "$TEMPLATE_ARCHIVE" -d "$TEMPLATE_UNPACK"
          if [ -d "$TEMPLATE_UNPACK/templates" ]; then
            cp -R "$TEMPLATE_UNPACK/templates/." "$TEMPLATE_DIR/"
          else
            cp -R "$TEMPLATE_UNPACK/." "$TEMPLATE_DIR/"
          fi
          godot --version

      - name: Decode upload keystore
        shell: bash
        env:
          KEYSTORE_B64: ${{ secrets.ANDROID_KEYSTORE_BASE64 }}
        run: |
          set -euo pipefail
          KEYSTORE_DIR="$RUNNER_TEMP/keystore"
          mkdir -p "$KEYSTORE_DIR"
          printf '%s' "$KEYSTORE_B64" | base64 --decode > "$KEYSTORE_DIR/upload.keystore"
          chmod 600 "$KEYSTORE_DIR/upload.keystore"
          test -s "$KEYSTORE_DIR/upload.keystore"
          echo "Upload keystore decoded to the runner temp directory."

      - name: Configure Godot editor settings
        shell: bash
        run: |
          set -euo pipefail
          ANDROID_SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/.android/sdk}}"
          GODOT_CONFIG_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/godot"
          mkdir -p "$GODOT_CONFIG_DIR"
          cat > "$GODOT_CONFIG_DIR/editor_settings-4.3.tres" <<EOF
          [gd_resource type="EditorSettings" load_steps=1 format=3]

          [resource]
          export/android/android_sdk_path = "$ANDROID_SDK"
          export/android/java_sdk_path = "$JAVA_HOME"
          EOF

      - name: Install Android build template and import project
        shell: bash
        run: |
          set -euo pipefail
          godot --headless --path . --install-android-build-template
          godot --headless --path . --import

      - name: Export signed release AAB
        shell: bash
        env:
          GODOT_ANDROID_KEYSTORE_RELEASE_PATH: ${{ runner.temp }}/keystore/upload.keystore
          GODOT_ANDROID_KEYSTORE_RELEASE_USER: ${{ secrets.ANDROID_KEY_ALIAS }}
          GODOT_ANDROID_KEYSTORE_RELEASE_PASSWORD: ${{ secrets.ANDROID_KEYSTORE_PASSWORD }}
        run: |
          set -euo pipefail
          mkdir -p "$(dirname "$AAB_PATH")"
          godot --headless --path . --export-release "$EXPORT_PRESET" "$AAB_PATH"
          test -s "$AAB_PATH"
          ls -lh "$AAB_PATH"

      - name: Verify signature
        shell: bash
        run: |
          set -euo pipefail
          jarsigner -verify -verbose -certs "$AAB_PATH" > /dev/null
          echo "AAB signature verified."

      - name: Upload release AAB artifact
        uses: actions/upload-artifact@v7
        with:
          name: pickyll-release-aab
          path: build/pick-your-love-lines-release.aab
          if-no-files-found: error
          retention-days: 14
```

Adapt before use:

- The decode step writes the upload keystore to `$RUNNER_TEMP/keystore/upload.keystore`, and the export step passes the same absolute path via `${{ runner.temp }}/keystore/upload.keystore` in `GODOT_ANDROID_KEYSTORE_RELEASE_PATH` (Godot does not expand `~`, and runner temp files are discarded when the job ends). Confirm the resolved path in a dry run before relying on it. A Play Console upload step (for example with a service account) can be added later, but keep the workflow manual and environment-protected.
- `--install-android-build-template` requires the matching export templates and Android SDK; if your pinned Godot version handles the template differently, install it via the editor and adjust the workflow.
- The Android SDK packages (`build-tools;34.0.0`, `platforms;android-34`) must match the target/compile SDK required by the Gradle template and the current Google Play target API rule (Section 8).
- Do not add `pull_request` triggers to the release workflow. Keep it `workflow_dispatch` only, with the protected `release` environment.
- Never upload the keystore, `editor_settings`, or decoded secrets as artifacts; upload only the signed AAB and keep its retention short.

## 7. Step 5 - Verify the Artifact Before Uploading to Play

```bash
# Confirm the signer certificate (upload key) on the AAB
jarsigner -verify -verbose -certs build/pick-your-love-lines-release.aab

# Optional: inspect the generated APKs from the AAB with bundletool
bundletool build-apks --bundle=build/pick-your-love-lines-release.aab --output=build/app.apks --mode=universal
unzip -l build/app.apks
# Then verify the APK signature with apksigner:
apksigner verify --verbose --print-certs build/universal.apk
```

Checks:

- [ ] `jarsigner -verify` reports the JAR/AAB as verified with no unsigned entries.
- [ ] The certificate distinguished name matches the upload key you created (not `CN=Android Debug`).
- [ ] The version code in the AAB is higher than every previously uploaded build.
- [ ] The package ID is the confirmed final ID ending in `.pickyourlovelines`.
- [ ] Install the AAB through Play Console **internal testing** and smoke-test the real release build before promoting it.

## 8. Target SDK, Build Tools, and Engine Notes

- Google Play raises its target API level requirement every year (historically for new apps and updates around August 31). Check the current requirement in Play Console before building; recent cycles require at least Android 15 (API 35) or newer. Godot 4.3's default target SDK can be lower than the current Play requirement.
- If Play Console requires a newer target SDK than the pinned Godot version supports, set `gradle_build/target_sdk` and `gradle_build/min_sdk` in the release preset accordingly, install the matching `platforms;android-<N>` / `build-tools;<version>` SDK packages, and confirm the Godot version / Android build template supports that compile SDK. Upgrading to a newer Godot 4.x release is the cleanest path when the bundled template is too old (the workflows pin `GODOT_VERSION` in one place).
- JDK 17 is used by the existing debug workflow and by this guide. Keep the Gradle template's Java/Kotlin requirements in mind if you upgrade Godot.
- Because the app is portrait-only, `screen/immersive_mode=true`, and GL Compatibility is used, no extra signing-related configuration is required for those options.

## 9. Google Play Console Setup (after the first signed AAB exists)

1. Create the app in Play Console: name **Pick Your Love Lines**, default language English, type **Game**, **Free**.
2. Confirm the package ID matches the signed AAB exactly.
3. Enroll in **Play App Signing** (recommended/required for new apps). Google generates and holds the app signing key; your keystore is the upload key. Keep the upload certificate details from Play Console with your offline backups.
4. Complete **App content**: privacy policy URL, ads declaration, content rating questionnaire, target audience (13+), Data Safety form, and any other declarations.
5. Complete **Store presence**: main store listing (copy and graphics from `docs/store-listing.md`), store settings, and countries/regions.
6. Upload the signed AAB to **Internal testing** first; add testers; complete the pre-launch report; check for crashes, icon, and layout issues on real devices.
7. Promote to closed/open testing if desired, then production. Roll out in stages and keep the previous AAB available for rollback.

## 10. Versioning and Rollback

- Bump `version/code` in `export_presets.cfg` for every Play upload; optionally bump `version/name` and `project.godot` `config/version`.
- Never delete old workflow runs/artifacts needed for rollback; Play keeps previous AABs for testing tracks.
- An uploaded AAB cannot be deleted from Play, only superseded. Test in internal testing first.
- If the upload key is compromised: reset the upload key in Play Console, generate a new keystore, update the four GitHub secrets, and rebuild.

## 11. Quick Checklist

- [ ] Final package ID confirmed (ends in `.pickyourlovelines`) and applied everywhere.
- [ ] Upload keystore generated offline with strong passwords (keystore password = key password) and backed up in two safe places.
- [ ] Keystore never committed; `.gitignore` rules intact.
- [ ] GitHub environment `release` created with required reviewers; four secrets set: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
- [ ] `Android Release` preset added with Gradle build enabled, `export_format=1` (AAB), final package ID, launcher icons, and incremented version code.
- [ ] Release workflow added as `workflow_dispatch` only, using the protected environment and release keystore environment variables.
- [ ] Signed AAB built in GitHub Actions, signature verified, uploaded to Play internal testing first.
- [ ] Play App Signing enabled; upload key certificate recorded offline.
- [ ] Play Console declarations, Data Safety, ads declaration, and privacy policy URL completed and consistent with `docs/privacy-policy.md` and `docs/store-listing.md`.
