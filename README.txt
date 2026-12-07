WELLNESS COMPANION — INSTALLATION GUIDE
======================================

WHAT THIS IS
A simple dark-mode PWA for routine checklists, water tracking, weight history and BMI.
It has no ads, account, analytics or cloud database. App data is stored in the browser on your device.

IMPORTANT LIMITATIONS
- For easiest install and offline caching, publish the files to an HTTPS host such as GitHub Pages.
- Once installed and cached, the app interface can work offline.
- Export a backup from Settings or Trackers. Clearing browser/site data may erase app data.
- This PWA does not provide a real Android home-screen widget.
- Reminders are checked only while the app is open. Android/browser restrictions mean notifications are NOT guaranteed if the app is closed.
- This is a wellness tracker, not medical advice.

PUBLISH FREE USING GITHUB PAGES
1. On your phone or computer, sign in to GitHub or create a free account.
2. Create a new repository. For the easiest setup, set it to Public (the source code will be public; your tracker data is not uploaded by this app).
3. Upload these files and folders' contents to the repository root:
   index.html, style.css, app.js, manifest.webmanifest, sw.js, icon.svg, README.txt
4. In the repository, open Settings > Pages.
5. Under Build and deployment, choose Deploy from a branch, select main and / (root), then Save.
6. Wait for GitHub Pages to publish the site. Open the provided https://...github.io/... address in Chrome on your Samsung.
7. In Chrome, tap the three-dot menu and choose "Install app" or "Add to Home screen" (wording can vary).
8. Open the installed app once while online. Then test it in Airplane mode to confirm the interface loads offline.

PRIVACY
The app does not send routine, weight or water data to a server. Hosting provides the app files only. Do not upload your exported personal backup JSON to a public repository.

UPDATES
If you replace the app files later, the service worker cache may take a short time to refresh. Reopen the app online after publishing updates.

LOCAL PREVIEW
You can open index.html as a file for a basic preview, but installability, service-worker offline caching and notifications generally require a secure HTTPS origin. Use HTTPS hosting for the intended PWA experience.
