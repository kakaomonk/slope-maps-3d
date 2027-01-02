# Slope maps 3D

3D ski trail maps for 238 North American resorts, live at
https://kakaomonk.github.io/slope-maps-3d/ (GitHub Pages, `main` branch, root).

## Project notes

- Static site: plain JS with three.js r128 from a CDN. No build step, no framework.
- `app.js`: 3D map, UI, GPS, live status. All UI text is in `TXT`, in Korean (`ko`) and
  English (`en`). Always update both.
- `match.js`: matches run and lift names in status feeds to names on the map.
- `data/`: generated from OpenStreetMap via OpenSkiMap/OpenSkiStats (ODbL). Never edit
  by hand, and keep the attribution in the footer and README.
- Status: 63 resorts come from the public `jacobschulman/ski-run-scraper` feed, read in
  the browser. `status.json` is the fallback copy.
- Moonstone: `.github/workflows/moonstone.yml` runs `updater/update_moonstone.py` hourly
  in season and commits `moonstone.json`. Never edit that file by hand. Always
  `git pull --rebase` before pushing. `UpdateMoonstone.java` is a Java copy of the same
  logic, so keep the two in sync.
- Those bot commits don't rebuild Pages, so `app.js` reads `moonstone.json` from
  raw.githubusercontent.com. This only works on the github.io address.
- GPS never leaves the device. Position is stored only when the user presses Record: the
  track goes to localStorage (`tracks`, and `rec` while recording). Never send or upload it.
- Run locally with: `python -m http.server 8000`
- Test at phone width (390px) as well as desktop.

## Offline support

- `sw.js` (service worker) saves the page, scripts, three.js, fonts, icons and every file
  listed in `data/index.json` after the first visit, then serves them from the device.
- **Raise `VERSION` in `sw.js` by 1 in the same commit whenever you change `index.html`,
  `app.js`, `match.js`, `manifest.webmanifest`, anything in `icons/` or `data/`, or a CDN
  or font address.** Without it, people who have already visited keep the old files.
  With it, open pages show a refresh button (`#fresh`) once the new version is saved, and
  anyone who ignores it gets the new version the next time they open the site.
- Don't raise it for `status.json`, `moonstone.json`, `updater/`, workflows, README or
  CLAUDE.md. Status files are never served from the versioned cache first.
- CDN and font addresses appear in both `index.html` and `sw.js`. Keep them identical.
  A new page script also has to be added to `SHELL` in `sw.js`.
- `status.json` and `moonstone.json`: network first, saved copy after 4 seconds
  (`SLOW` in `sw.js`) or on failure. Live reports from raw.githubusercontent.com are kept
  per resort in localStorage by `keep()` in `app.js`: the saved one is on screen at once
  with its time, and is replaced when the network answers.
- Reports older than 4 days are not shown at all, online or offline.
- On `localhost` and `127.0.0.1` the network always comes first, so edits show up at once.
  To test exactly what visitors get, open http://app.localhost:8000/ instead.
- Test offline by stopping the server and opening a resort you have not opened before.

## Design

- The look is alpenglow: a pastel sky, lilac shadows and one flat pastel per state or
  province (`tint()` in `app.js`). Colours are CSS variables at the top of `index.html`.
- Bagel Fat One (`--fat`) is for names and big numbers only. All other text is IBM Plex Sans KR.
- Run colours show difficulty (`COL` in `app.js`): green, blue, black. Don't restyle them away.
