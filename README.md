# Workout Tracker
<img width="350" height="759" alt="image" src="https://github.com/user-attachments/assets/220fe134-2072-4691-8489-7556a0b17206" />
<img width="350" height="759" alt="image" src="https://github.com/user-attachments/assets/4d5b7758-6fea-408e-a924-7da4981c9fea" />

An offline-first, framework-free progressive web app (PWA) for logging gym workouts and tracking strength progress over time.

## Features

- Log workouts with exercises, sets, weight (kg) and reps
- Exercise library with search, images and muscle target tags
- Last-session hints when picking exercises (previous weight/reps pre-filled)
- Progress analytics: best weight per session with day/month/year grouping, drawn on a canvas graph plus a history table
- JSON export/import backup: every record is checked before anything is written, and an import is all-or-nothing
- Picks up where you left off: the open screen and any unfinished workout survive closing or reloading the app
- "Workout in progress" notification that stays until you end or discard the workout (needs notification permission)
- Works offline: IndexedDB storage + service worker caching + installable via web app manifest (the Google Fonts are not cached, so offline it uses system fonts)

## Tech

HTML, CSS, vanilla JavaScript, IndexedDB, Canvas API, Service Workers, Web App Manifest.

## Run it

It's a static site — no build step.

1. Serve the folder over HTTP (service workers need a server, they won't work from `file://`):

   ```bash
   npx serve .
   # or
   python3 -m http.server 8000
   ```

2. Open the URL in your browser (e.g. `http://localhost:8000`).
3. To install as an app on your phone: open the site (for example its GitHub Pages URL) in Chrome → menu → "Add to Home screen".

To ship an update, bump `CACHE_NAME` in `sw.js`. Saved data lives in IndexedDB and is kept across updates.

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | all app screens (home, workout, picker, exercise form, finalize, analytics) |
| `style.css` | dark theme, layout, animations |
| `app.js` | all logic: IndexedDB layer, session resume, navigation, rendering, analytics pipeline, export/import |
| `fx.js` | visual effects only: tap ripples, list stagger, page transitions |
| `sw.js` | service worker: pre-caches the app shell for offline use, keeps the workout notification up |
| `manifest.json` | PWA install metadata (name, icons, theme, standalone mode) |
| `icons/` | app icons (192, 512, maskable, apple touch icon) |
