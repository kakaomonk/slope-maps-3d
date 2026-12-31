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
- GPS stays on the device. Never send or store it.
- Run locally with: `python -m http.server 8000`
- Test at phone width (390px) as well as desktop.
