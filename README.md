# Shaadi Gift Tracker

An installable web app (PWA) to track gifts, bhaji and bagga boxes for relatives at a wedding.

- Families grouped by area tag, with required and given counts per item, and stock bought vs left.
- Works offline once opened, syncs live between phones through Firebase (free Spark plan).
- Troubleshooting log, backup and restore, import and export for Excel rows.

## Use
Open the GitHub Pages address on your phone, then use the browser menu: **Add to Home screen**.
In **Setup** type the same secret family code on every phone to share one list.

## Files
- `index.html` the whole app (plain HTML, CSS and JS)
- `sync.bundle.js` built Firebase sync layer (from `src/sync.js`, run `npm install && npm run build`)
- `src/firebase-config.js` public Firebase web config
- `firestore.rules` security rules to paste in the Firebase console
- `manifest.webmanifest`, `sw.js`, `icon-*.png` make it installable and usable offline
