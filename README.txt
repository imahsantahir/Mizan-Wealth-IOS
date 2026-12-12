MIZAN WEALTH v5.0 — CLOUDFLARE & GITHUB iOS BUILD PACKAGE
=========================================================

1. UPLOAD TO GITHUB
   - Unzip this folder and upload all files & folders (including the hidden
     ".github" folder) to the main branch of your GitHub repository.

2. DEPLOY WEB APP ON CLOUDFLARE PAGES
   - In Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git.
   - Select your GitHub repository.
   - Build command: (leave blank)
   - Build output directory: /
   - Click "Save and Deploy". Every future push updates your live web app automatically.

3. BUILD iOS IPA IN GITHUB ACTIONS
   - Open your GitHub repository -> click the "Actions" tab.
   - Select "Build Mizan Wealth iOS IPA" -> click "Run workflow" (or it runs automatically on every push to main).
   - When the green checkmark finishes, scroll down to "Artifacts" and download "MizanWealth-iOS-IPA".
   - (Android APK & AAB are also available under "Build Mizan Wealth Android APK & AAB".)
