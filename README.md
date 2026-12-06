# Mizan Wealth — iOS IPA Build Package

This package wraps your latest Mizan Wealth web app (`www/`) with Capacitor and includes a GitHub Actions workflow to compile an iOS `.ipa` in the cloud without needing a Mac.

## How to Generate `MizanWealth.ipa`

1. Create a new repository on [GitHub](https://github.com/new) (e.g., `mizan-wealth-ios`).
2. Extract this ZIP and upload all files/folders (`package.json`, `capacitor.config.json`, `www/`, and `.github/workflows/build-ipa.yml`) to the repository.
3. Open the **Actions** tab in your GitHub repository.
4. Select **Build iOS IPA** and click **Run workflow** (it also runs automatically when you push to `main`).
5. Once the workflow finishes (~3–4 minutes), scroll to the **Artifacts** section at the bottom of the workflow run and download **`MizanWealth-IPA`** (`MizanWealth.ipa`).
6. Install `MizanWealth.ipa` onto your iPhone using **Sideloadly** or **AltStore** on Windows.
