# 북미 3D 슬로프맵 / North America 3D slope maps

Unofficial 3D trail maps for 238 US and Canadian ski resorts, with run and lift status where a feed exists and your GPS position.
미국·캐나다 스키장 238곳의 비공식 3D 슬로프맵입니다. 데이터가 있는 곳은 오픈 현황을, GPS로 내 위치를 보여줍니다.

## GitHub Pages에 올리기

1. GitHub에서 새 **Public** 저장소를 만듭니다. 예: `slope-maps-3d`
2. **Add file > Upload files**를 열고 이 폴더 **안의 모든 것**(`data` 폴더 포함)을 끌어다 놓고 커밋합니다. `index.html`이 맨 위에 있어야 합니다.
3. **Settings > Pages**에서 **Deploy from a branch**, **main**, **/ (root)**를 고르고 저장합니다.
4. 몇 분 뒤 `https://<GitHub 아이디>.github.io/slope-maps-3d/`를 폰에서 엽니다.

## Deploy to GitHub Pages

1. Create a new **Public** repository, for example `slope-maps-3d`.
2. Open **Add file > Upload files**, drag in **everything inside** this folder including `data`, and commit. `index.html` must sit at the top level.
3. In **Settings > Pages**, choose **Deploy from a branch**, **main**, **/ (root)**, and save.
4. After a few minutes, open `https://<your GitHub username>.github.io/slope-maps-3d/`.

Link to one resort with its id from `data/index.json`, for example `#blue-mountain` or `#whistler-blackcomb`.

## 현황 / Status

- When a resort is opened, the page reads the newest report from the public `ski-run-scraper` project. If that fails it shows the copy in `status.json`, with its time.
- Mount St. Louis Moonstone is not in that feed. A GitHub Action reads its official status page every hour and saves `moonstone.json`.
- 문스톤은 그 데이터에 없어서, GitHub Action이 공식 현황 페이지를 매시간 읽어 `moonstone.json`에 저장합니다.

### 문스톤 자동 갱신 켜기

1. 저장소에서 **Add file > Create new file**을 누르고 파일 이름에 `.github/workflows/moonstone.yml`을 입력합니다.
2. `updater/moonstone-workflow.yml`의 내용을 그대로 붙여 넣고 커밋합니다. (점으로 시작하는 폴더는 끌어다 놓을 때 빠지기 쉬워서 이렇게 합니다.)
3. **Actions > Update Moonstone status > Run workflow**를 눌러 한 번 실행합니다. 초록색 체크가 나오면 끝입니다.

### Turn on Moonstone updates

1. In the repository, choose **Add file > Create new file** and type `.github/workflows/moonstone.yml` as the name.
2. Paste in everything from `updater/moonstone-workflow.yml` and commit. (Folders that start with a dot are easily missed when you drag files in.)
3. Go to **Actions > Update Moonstone status > Run workflow** and run it once. A green check means it works.

It runs hourly from about 7 am to 10 pm Toronto time, November to April. From 4 pm it uses the night skiing list. If the page cannot be read or its layout changes, the run fails and the last good status stays, with its time shown on the map.

`updater/UpdateMoonstone.java` does the same job in Java 17+. The Action uses the Python one.

## Offline / 오프라인

- After the first visit every map is saved on the device, so any resort opens without internet. Wait for the "All maps are saved" note before you leave. On iPhone, add the site to the Home Screen and open it there once while online.
- 한 번 접속하면 모든 지도가 기기에 저장되어 인터넷 없이도 열립니다. 떠나기 전에 "모든 지도를 저장했습니다" 안내를 확인하세요. 아이폰은 홈 화면에 추가한 뒤 온라인 상태에서 그 앱을 한 번 열어 주세요.

## Privacy / 개인정보

Your position is used only in your browser and is never sent. It is stored only if you press **Record**: the track is kept on your device, and you can delete it under **My tracks**. Recording works while the page is open and the screen is on.
위치는 브라우저 안에서만 쓰이고 전송하지 않습니다. **기록 시작**을 눌렀을 때만 지나간 길을 이 기기에 저장하며, **내 기록**에서 지울 수 있습니다. 페이지가 열려 있고 화면이 켜져 있는 동안에만 기록됩니다.

## Credits

- Runs and lifts © OpenStreetMap contributors, ODbL (https://www.openstreetmap.org/copyright), via OpenSkiMap (https://openskimap.org) and OpenSkiStats (https://openskistats.org). The files in `data` are derived from that database and stay under ODbL.
- Status: https://github.com/jacobschulman/ski-run-scraper and https://www.mountstlouis.com/status/
- Moonstone elevation: Terrain Tiles on AWS (https://registry.opendata.aws/terrain-tiles/)
- three.js r128 (MIT)

Not for navigation or safety decisions. Follow resort signs and closures.
길 안내나 안전 판단용이 아닙니다. 스키장 표지와 통제를 따르세요.
