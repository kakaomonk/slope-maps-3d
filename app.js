{
const $ = id => document.getElementById(id), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const store = { get(k){ try { return localStorage.getItem(k) } catch { return null } }, set(k, v){ try { localStorage.setItem(k, v) } catch {} } };
const framed = (() => { try { return self !== top } catch { return true } })();   // location is blocked inside other sites' frames
const FEED = "https://raw.githubusercontent.com/jacobschulman/ski-run-scraper/main/data/";

const TXT = {
  ko: { title:"북미 3D 슬로프맵", runs:"슬로프", lifts:"리프트", s1:"오픈", s2:"일부 오픈", s0:"닫힘", l1:"운행", l2:"일부 운행", l0:"멈춤", l3:"오늘 예정", l4:"대기", sn:"현황 없음", home:"전체 보기", only:"열린 곳만", names:"이름표", ex:"높이", len:"길이", drop:"표고차", avg:"평균 경사", max:"최대 경사", ride:"이 슬로프 내려가 보기", lift:"이 리프트 타고 올라가기", stop:"그만", seats:n=>n+"인승", type:{ c:"체어리프트", g:"곤돌라", f:"푸니쿨라", m:"무빙워크", d:"표면 리프트" }, of:(a,b)=>`<b>${a}</b>/ ${b} 열림`, total:n=>`<b>${n}</b>개`, base:"적설", asof:"현황 기준", old:"오래된 현황입니다. 공식 페이지를 확인하세요", none:"오픈 현황 없음, 지도만 표시", load:"산을 만드는 중…", fail:"지도를 불러오지 못했습니다. 다시 시도해 주세요", d:["난이도 없음","초급","중급","상급","파크","최상급"], ground:"지면 고도", findr:"슬로프 이름 검색", findl:"리프트 이름 검색", findm:"리조트나 주 이름 검색", nohit:"찾는 이름이 없습니다", live:"현황 있음", rl:(r,l)=>`슬로프 ${r} · 리프트 ${l}`, near:"가까운 순", line:"직선거리", fresh:"새 버전이 나왔습니다 · 새로고침", src:"현황", geo:"지도 © OpenStreetMap 기여자(ODbL), OpenSkiMap·OpenSkiStats 가공.", terr:"지형은 슬로프와 리프트 고도로 추정했고, 나무와 슬로프 폭은 근사치", me:"내 위치", wait:"위치 찾는 중…", deny:"위치 권한이 꺼져 있습니다. 브라우저 설정에서 이 사이트의 위치를 허용하세요", nofix:"위치를 찾지 못했습니다. 하늘이 트인 곳에서 다시 시도하세요", https:"위치는 HTTPS 주소에서만 쓸 수 있습니다", far:d=>`여기까지 직선 ${d}`, off:"슬로프 밖", or:" 또는 ", elev:"고도", acc:"오차", nl:(n,d)=>`가까운 운행 리프트: ${n} 탑승장 ${d} m`, offline:"오프라인", saved:"모든 지도를 저장했습니다. 인터넷 없이도 열립니다", log:"내 기록", rec:"기록 시작", recend:"기록 끝내기", recon:"기록 중", keep:"기록하는 동안 이 화면을 켜 두세요", down:"내리막", dist:"이동", top:"최고", min:"분", nlog:n=>`<b>${n}</b>번 기록`, nolog:"아직 기록이 없습니다. 지도의 '기록 시작'을 누르면 지나간 길이 남습니다", priv:"위치와 기록은 이 기기에만 저장되고 전송되지 않습니다", out:"리조트 밖", del:"기록 삭제", delq:"이 기록을 삭제할까요? 되돌릴 수 없습니다", short:"움직임이 없어 저장하지 않았습니다", full:"저장 공간이 부족해 기록을 저장하지 못했습니다" },
  en: { title:"North America 3D slope maps", runs:"Runs", lifts:"Lifts", s1:"Open", s2:"Partly open", s0:"Closed", l1:"Running", l2:"Partly running", l0:"Stopped", l3:"Later today", l4:"On hold", sn:"No status", home:"Whole hill", only:"Open only", names:"Names", ex:"Height", len:"Length", drop:"Drop", avg:"Avg grade", max:"Max grade", ride:"Ride down this run", lift:"Ride up this lift", stop:"Stop", seats:n=>n+"-seat", type:{ c:"Chairlift", g:"Gondola", f:"Funicular", m:"Carpet", d:"Surface lift" }, of:(a,b)=>`<b>${a}</b>of ${b} open`, total:n=>`<b>${n}</b>`, base:"Base", asof:"Status as of", old:"This status is old. Check the resort page", none:"No status report, map only", load:"Building the mountain…", fail:"Could not load the map. Please try again", d:["Unrated","Easy","More difficult","Most difficult","Park","Expert only"], ground:"Elevation", findr:"Search runs", findl:"Search lifts", findm:"Search resorts, states, provinces", nohit:"Nothing by that name", live:"Has status", rl:(r,l)=>`${r} runs · ${l} lifts`, near:"Nearest first", line:"straight line", fresh:"New version ready · Refresh", src:"Status", geo:"Map © OpenStreetMap contributors (ODbL), via OpenSkiMap and OpenSkiStats.", terr:"Terrain is estimated from run and lift elevations. Trees and run widths are approximate", me:"My location", wait:"Finding you…", deny:"Location is blocked. Allow it for this site in your browser settings", nofix:"No location fix. Try again under open sky", https:"Location only works on an HTTPS address", far:d=>`${d} from you in a straight line`, off:"Off the runs", or:" or ", elev:"Elevation", acc:"accuracy", nl:(n,d)=>`Nearest running lift: ${n}, ${d} m to boarding`, offline:"Offline", saved:"All maps are saved and open without internet", log:"My tracks", rec:"Record", recend:"Stop recording", recon:"Recording", keep:"Keep this screen on while recording", down:"descent", dist:"moved", top:"top", min:"min", nlog:n=>`<b>${n}</b>recorded`, nolog:"No tracks yet. Press Record on the map to keep the way you went", priv:"Your location and tracks stay on this device and are never sent", out:"Outside a resort", del:"Delete track", delq:"Delete this track? This cannot be undone", short:"You did not move, so nothing was saved", full:"Not enough storage, the track could not be saved" }
};
let lang = store.get("lang") === "en" ? "en" : "ko", T = TXT[lang];
let index = [], snap = {}, cur = null, status = null, tab = "runs", finding = false, onlyOpen = false, names = true, ex = 1.5, sel = null, ride = null, fly = null, items = [], busy = 0;
const COL = ["#7d6b63", "#1f8a5b", "#2f6fd0", "#2d2944", "#c23a7c", "#2d2944"];
const packs = {}, getJSON = (u, o) => fetch(u, o).then(r => { if (!r.ok) throw Error(r.status); return r.json() });

/* ---------- terrain ---------- */
let W = 1, D = 1, K = 1, E0 = 0, SP = 1, GR = null, nx = 1, nz = 1, H = null;
const cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
function gridAt(x, z){
  const [C, R, cell] = cur.grid, at = (r, c) => GR[Math.max(0, Math.min(R - 1, r)) * C + Math.max(0, Math.min(C - 1, c))];
  const c = (x + W / 2) / cell, r = (z + D / 2) / cell, ci = Math.min(C - 2, Math.floor(c)), ri = Math.min(R - 2, Math.floor(r)), u = c - ci, v = r - ri, q = [];
  for (let k = -1; k < 3; k++) q.push(cr(at(ri + k, ci - 1), at(ri + k, ci), at(ri + k, ci + 1), at(ri + k, ci + 2), u)); return cr(...q, v);
}
function elev(x, z){       // height on the drawn triangles, so everything sits exactly on the surface
  const c = Math.max(0, Math.min(nx - 1e-6, (x + W / 2) / W * nx)), r = Math.max(0, Math.min(nz - 1e-6, (z + D / 2) / D * nz)), i = c | 0, j = r | 0, u = c - i, v = r - j, n = nx + 1, k = j * n + i;
  const a = H[k], d = H[k + 1], b = H[k + n], e = H[k + n + 1]; return u + v <= 1 ? a + (d - a) * u + (b - a) * v : e + (b - e) * (1 - u) + (d - e) * (1 - v);
}
const Y = (x, z) => (elev(x, z) - E0) * ex;
const dec = f => { const o = []; let x = 0, z = 0; for (let i = 0; i < f.length; i += 2) o.push([x += f[i], z += f[i + 1]]); return o };
const abs = f => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o };
function smooth(p, step){ if (p.length < 2) return p; const c = new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(q[0], 0, q[1])), false, "centripetal"); c.arcLengthDivisions = Math.min(2500, Math.max(60, p.length * 12)); return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / step))).map(v => [v.x, v.z]) }
function resample(p, n){ const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const L = s[s.length - 1]; let k = 0;
  return Array.from({ length: n + 1 }, (_, i) => { const d = L * i / n; while (k < s.length - 2 && s[k + 1] < d) k++; const u = (d - s[k]) / (s[k + 1] - s[k] || 1); return [p[k][0] + (p[k + 1][0] - p[k][0]) * u, p[k][1] + (p[k + 1][1] - p[k][1]) * u] }) }
function setTerrain(){
  const [C, R, cell] = cur.grid; let h = 0; GR = cur.e.map(v => h += v); W = (C - 1) * cell; D = (R - 1) * cell; SP = Math.max(W, D); K = Math.max(1, SP / 1650);
  E0 = Math.min(...GR); const q = Math.min(1, 240 / Math.max(C * 2, R * 2)); nx = Math.max(60, Math.round((C - 1) * 2 * q)); nz = Math.max(60, Math.round((R - 1) * 2 * q)); H = new Float32Array((nx + 1) * (nz + 1));
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) H[k++] = gridAt(-W / 2 + W * i / nx, -D / 2 + D * j / nz);
}
function stats(o){
  const e = o.p.map(q => elev(...q)); let s = 0; o.s = [0];
  for (let i = 1; i < o.p.length; i++) o.s.push(s += Math.hypot(o.p[i][0] - o.p[i - 1][0], o.p[i][1] - o.p[i - 1][1], e[i] - e[i - 1]));
  o.e = e; o.len = s || 1; o.drop = Math.max(...e) - Math.min(...e); o.avg = Math.abs(e[0] - e[e.length - 1]) / o.len * 100; o.max = o.avg;
  const w = Math.max(2, Math.round(40 / (o.len / e.length))); for (let i = w; i < e.length; i++) o.max = Math.max(o.max, Math.abs(e[i] - e[i - w]) / (o.s[i] - o.s[i - w] || 1) * 100);
}
function setItems(){
  items = []; const step = SP > 4000 ? 12 : 6;
  cur.runs.forEach(([name, d, ls]) => { const o = { kind: "runs", name, d, lines: ls.map(l => smooth(dec(l), step)).filter(l => l.length > 1) }; if (!o.lines.length) return; o.p = o.lines[0]; if (elev(...o.p[0]) < elev(...o.p[o.p.length - 1])) o.p.reverse(); items.push(o) });
  cur.lifts.forEach(([name, type, seats, l]) => { const p = dec(l), L = p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0); if (L < 5) return; const o = { kind: "lifts", name, type, seats, L, p: resample(p, 40) }; o.lines = [o.p]; items.push(o) });
  items.forEach((o, i) => { o.id = i; o.st = null; stats(o) });
}
function applyStatus(){
  for (const k of ["runs", "lifts"]) { const l = items.filter(o => o.kind === k); if (!status) { l.forEach(o => o.st = null); continue } const m = matchStatus(l.map(o => o.name), status[k], k); l.forEach((o, i) => o.st = m.out[i]) }
}
const isOpen = o => o.st === 1 || o.st === 2, shown = o => !onlyOpen || !status || isOpen(o) || o === sel;

/* ---------- scene ---------- */
const stage = $("stage"), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 1, 6000);
let gl; try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { $("load-t").textContent = "WebGL을 켜야 3D가 보입니다 / WebGL is needed for 3D" }
if (gl) {
gl.setPixelRatio(Math.min(devicePixelRatio, 2)); stage.prepend(gl.domElement);
scene.fog = new THREE.Fog(0xf9d6d6, 1500, 4200);
scene.add(new THREE.HemisphereLight(0xfffafa, 0xcfcdf0, .8));
const sun = new THREE.DirectionalLight(0xffe3cc, .42); sun.position.set(500, 700, 900); scene.add(sun);
const ctl = new THREE.OrbitControls(cam, gl.domElement); ctl.enableDamping = !calm; ctl.maxPolarAngle = 1.48;

const cv = document.createElement("canvas"), g = cv.getContext("2d"); let tex = null, S = 1;
const cx = x => (x + W / 2) * S, cz = z => (z + D / 2) * S;
const path = (p, close) => { g.beginPath(); p.forEach((q, i) => g[i ? "lineTo" : "moveTo"](cx(q[0]), cz(q[1]))); if (close) g.closePath() };
const line = (p, m, c, dash) => { path(p); g.lineWidth = m * S; g.strokeStyle = c; g.setLineDash(dash ? dash.map(v => v * S) : []); g.stroke(); g.setLineDash([]) };
const each = (o, m, c, d) => o.lines.forEach(l => line(l, m, c, d));
let seed = 7, trees = [], mask = null; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
function treeline(){ const [la, lo] = cur.ll; if (lo > -95) return 1500 - (la - 44) * 100; if (la < 42 && lo < -118) return 3150 - (la - 37.6) * 200; return 3500 - (la - 39) * 115 - (lo < -120.5 ? 350 : 0) }
function setTrees(){
  const c = document.createElement("canvas"), k = Math.min(.25, 1100 / SP); c.width = Math.max(1, W * k | 0); c.height = Math.max(1, D * k | 0); const m = c.getContext("2d");
  const go = (p, w, fill) => { m.beginPath(); p.forEach((q, i) => m[i ? "lineTo" : "moveTo"]((q[0] + W / 2) * k, (q[1] + D / 2) * k)); m.lineWidth = Math.max(2, w * k); m.lineCap = "round"; m.stroke(); if (fill) m.fill() };
  items.forEach(o => o.lines.forEach(l => go(l, o.kind === "lifts" ? 17 : 31))); const dc = cur.decor;
  if (dc) { [...dc.ponds, ...dc.lots, ...dc.lodges].forEach(s => { const p = abs(s); go([...p, p[0]], 22, 1) }); dc.roads.forEach(r => go(abs(r), 34)) }
  const d = m.getImageData(0, 0, c.width, c.height).data; mask = (x, z) => d[(Math.min(c.height - 1, Math.floor((z + D / 2) * k)) * c.width + Math.min(c.width - 1, Math.floor((x + W / 2) * k))) * 4 + 3] > 60;
  const sp = Math.max(10.5, Math.sqrt(W * D / 19000)), big = Math.max(1, sp / 10.5 * .72), tl = treeline(), lo = E0 + (Math.max(...GR) - E0) * .1; seed = 7; trees = [];
  for (let x = -W / 2 + sp / 2; x < W / 2 - 4; x += sp) for (let z = -D / 2 + sp / 2; z < D / 2 - 4; z += sp) {
    const a = x + (rnd() - .5) * sp * .8, b = z + (rnd() - .5) * sp * .8, h = elev(a, b), r = rnd(), t = rnd(), v = rnd();
    if (r > growth(h, tl, lo) || mask(a, b)) continue; trees.push([a, b, (8 + t * 8) * big * (h > tl - 200 ? .7 : 1), v]) }
}
const growth = (h, tl, lo) => Math.min(.93, Math.max(0, (tl - h) / 160)) * (h < lo ? .3 : 1);

function paint(){
  g.fillStyle = "#f8f5fb"; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = "rgba(140,128,184,.27)";
  for (const t of trees) { const r = t[2] * .42; g.beginPath(); g.ellipse(cx(t[0] - r * .8), cz(t[1] - r), r * S, r * 1.2 * S, -.6, 0, 7); g.fill() }
  const dc = cur.decor; if (dc) { dc.roads.forEach((r, i) => line(abs(r), i ? 8 : 22, "#a5a0b5")); dc.lots.forEach(s => { path(abs(s), 1); g.fillStyle = "#d5d0de"; g.fill() }); dc.ponds.forEach(s => { path(abs(s), 1); g.fillStyle = "#a5d4ee"; g.fill() }) }
  g.lineCap = "round"; g.lineJoin = "round"; const k = Math.min(K, 2.3), rs = items.filter(o => o.kind === "runs" && shown(o));
  rs.forEach(o => each(o, 27 * Math.min(K, 1.7), "#ffffff"));
  if (!ride) {
    if (status) { g.lineCap = "butt"; rs.filter(o => o.st === 0).forEach(o => each(o, 8 * k, "#a39eb5", [14 * k, 10 * k])); g.lineCap = "round"; g.globalAlpha = .5; rs.filter(o => o.st === null).forEach(o => each(o, 5 * k, COL[o.d])); g.globalAlpha = 1 }
    rs.filter(o => !status || isOpen(o)).sort((a, b) => a.d - b.d).forEach(o => each(o, (o.d === 4 ? 8 : 13) * k, COL[o.d]));
    if (sel?.kind === "runs") { each(sel, 26 * k, "#ffc93c"); each(sel, 15 * k, sel.st === 0 ? "#8d88a0" : COL[sel.d]) }
  }
  tex.needsUpdate = true;
}

let world = null, ground = null, forest = [], movers = [], extra = null;
const drop = o => { scene.remove(o); o.traverse(m => { m.geometry?.dispose(); [m.material].flat().forEach(x => { x?.map && x.map !== tex && x.map.dispose(); x?.dispose() }) }) };
const M = new THREE.Object3D(), col = new THREE.Color(), PAL = ["#4b8078", "#5f9486", "#3f7070", "#76a896", "#93b3ae"];
function plant(list, into){
  const cone = (r, lo, hi, snow) => { const c = new THREE.ConeGeometry(r, hi - lo, 6); c.translate(0, (hi + lo) / 2, 0); const m = new THREE.InstancedMesh(c, new THREE.MeshLambertMaterial({ flatShading: true }), Math.max(1, list.length)); m.count = list.length; m.frustumCulled = false;
    list.forEach((t, i) => { M.position.set(t[0], Y(t[0], t[1]) - .5, t[1]); M.rotation.set(0, t[3] * 6, 0); M.scale.setScalar(t[2]); M.updateMatrix(); m.setMatrixAt(i, M.matrix); m.setColorAt(i, col.set(snow ? (t[3] > .45 ? "#fdf6f8" : "#8dbaa9") : PAL[t[3] * 5 | 0])) }); into.add(m); return m };
  return [cone(.32, 0, .72, 0), cone(.21, .42, 1.02, 1)];
}
function build(){
  if (world) drop(world); world = new THREE.Group(); movers = []; scene.add(world);
  const geo = new THREE.PlaneGeometry(W, D, nx, nz); geo.rotateX(-Math.PI / 2); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, (H[i] - E0) * ex); geo.computeVertexNormals();
  ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex })); world.add(ground);
  const v = [], base = -SP * .022, n = 120, edge = (x0, z0, x1, z1) => { for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, ax = x0 + (x1 - x0) * a, az = z0 + (z1 - z0) * a, bx = x0 + (x1 - x0) * b, bz = z0 + (z1 - z0) * b, ay = Y(ax, az), by = Y(bx, bz); v.push(ax, ay, az, ax, base, az, bx, by, bz, bx, by, bz, ax, base, az, bx, base, bz) } };
  edge(-W/2, D/2, W/2, D/2); edge(W/2, D/2, W/2, -D/2); edge(W/2, -D/2, -W/2, -D/2); edge(-W/2, -D/2, -W/2, D/2);
  const sk = new THREE.BufferGeometry(); sk.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); sk.computeVertexNormals(); world.add(new THREE.Mesh(sk, new THREE.MeshLambertMaterial({ color: 0xa9a3cf, side: 2 })));
  forest = plant(trees, world);
  cur.decor?.lodges.forEach(s => { const p = abs(s), e = new THREE.ExtrudeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(q[0], -q[1]))), { depth: 10, bevelEnabled: false }); e.rotateX(-Math.PI / 2); const m = new THREE.Mesh(e, [new THREE.MeshLambertMaterial({ color: 0xffffff }), new THREE.MeshLambertMaterial({ color: 0xe58f7b })]); m.position.y = Y(...p[0]); world.add(m) });

  const bars = [], up = new THREE.Vector3(0, 1, 0), bar = (a, b, r, c) => { const d = b.clone().sub(a), l = d.length(); if (l < .01) return; M.position.copy(a).addScaledVector(d, .5); M.quaternion.setFromUnitVectors(up, d.normalize()); M.scale.set(r, l, r); M.updateMatrix(); bars.push([M.matrix.clone(), c]) }, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  items.filter(o => o.kind === "lifts").forEach(o => {
    const air = "cg".includes(o.type), hi = ({ c: 13, g: 17, d: 6 })[o.type] || 1.4, n = Math.max(3, Math.min(60, Math.round(o.L / (air || o.type === "d" ? 75 : 15)))), pt = resample(o.p, n), off = air ? 4.5 * Math.min(K, 1.8) : 0, th = Math.min(K, 2.4);
    o.rope = pt.map(([x, z], i) => V3(x, Y(x, z) + (air && (i === 0 || i === n) ? 7 : hi), z)); o.air = air; if (!shown(o)) return;
    const c = o === sel ? "#ffc93c" : isOpen(o) ? "#d23c2b" : o.st === 3 || o.st === 4 ? "#f0a63a" : o.st === 0 ? "#8d88a0" : "#4d4a70", steel = o.st === 0 ? "#a39eb5" : "#4a4664";
    const dir = pt.map((q, i) => { const a = pt[Math.max(0, i - 1)], b = pt[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }), side = (i, s) => V3(o.rope[i].x + dir[i][1] * off * s, o.rope[i].y, o.rope[i].z - dir[i][0] * off * s);
    for (let i = 0; i <= n; i++) if ((air || o.type === "d") && i && i < n) { const r = o.rope[i]; bar(V3(r.x, r.y - hi - 1, r.z), r, .8 * th, steel); if (air) bar(side(i, 1.2), side(i, -1.2), .6 * th, steel) }
    for (let i = 0; i < n; i++) for (const s of off ? [1, -1] : [1]) bar(side(i, s), side(i + 1, s), (hi > 2 ? .75 : 1.7) * th, c);
    if (!air) return; const f = Math.min(1.9, Math.max(1, K * .6));
    for (const i of [0, n]) { const b = new THREE.Mesh(new THREE.BoxGeometry(14 * f, 8 * f, 24 * f), new THREE.MeshLambertMaterial({ color: c })); b.position.copy(o.rope[i]); b.position.y -= 2; b.rotation.y = Math.atan2(dir[i][0], dir[i][1]); world.add(b) }
    const N = Math.max(4, Math.min(130, Math.round(o.L / (28 * f * (o.type === "g" ? 2.2 : 1))) * 2)), big = o.type === "g" ? 4 : 1.2 + (o.seats || 4) * .55, ch = new THREE.InstancedMesh(new THREE.BoxGeometry(big * f, (o.type === "g" ? 4 : 2.6) * f, (o.type === "g" ? 3.4 : 2) * f), new THREE.MeshLambertMaterial({ color: o.st === 0 ? 0xa39eb5 : 0x2d2944 }), N); ch.frustumCulled = false; world.add(ch);
    movers.push({ ch, N, rope: o.rope, n, off, dir, on: isOpen(o), v: 5 / o.L });
  });
  if (bars.length) { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 5), new THREE.MeshLambertMaterial(), bars.length); m.frustumCulled = false; bars.forEach((b, i) => { m.setMatrixAt(i, b[0]); m.setColorAt(i, col.set(b[1])) }); world.add(m) }
  moveChairs(0); M.quaternion.identity(); drawTrack();
}
const tmp = new THREE.Object3D();
function moveChairs(t){
  for (const m of movers) { if (!m.on && t) continue;
    for (let i = 0; i < m.N; i++) { let f = (i / m.N * 2 + t * m.v) % 2; const s = f < 1 ? 1 : -1; if (f >= 1) f = 2 - f;
      const k = Math.min(m.n - 1, Math.floor(f * m.n)), u = f * m.n - k, a = m.rope[k], b = m.rope[k + 1], d = m.dir[k];
      tmp.position.set(a.x + (b.x - a.x) * u + d[1] * m.off * s, a.y + (b.y - a.y) * u - 4, a.z + (b.z - a.z) * u - d[0] * m.off * s); tmp.rotation.y = Math.atan2(d[0], d[1]); tmp.updateMatrix(); m.ch.setMatrixAt(i, tmp.matrix) }
    m.ch.instanceMatrix.needsUpdate = true }
}

/* ---------- camera ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function go(p, t, now){ if (now || calm) { cam.position.copy(p); ctl.target.copy(t); fly = null } else fly = { a: cam.position.clone(), b: p, c: ctl.target.clone(), d: t, t: 0 } }
function home(now){ let x = 0, z = 0; items.forEach(o => { if (o.kind === "runs") { const a = o.p[0], b = o.p[o.p.length - 1]; x += b[0] - a[0]; z += b[1] - a[1] } }); const q = Math.hypot(x, z) || 1; x = x / q || .9; z = z / q;
  const n = Math.max(1, 1.2 / cam.aspect) * SP * (K > 2 ? 1.17 : 1); go(V(x * .69 * n, (Y(0, 0) + .37 * n), z * .69 * n), V(-x * .03 * SP, Y(0, 0) * .8, -z * .03 * SP), now) }
function focus(o){ const a = o.p[0], b = o.p[o.p.length - 1], up = o.kind === "lifts", hi = up ? b : a, lo = up ? a : b, L = Math.max(120, Math.hypot(hi[0] - lo[0], hi[1] - lo[1])), n = Math.max(1, 1.1 / cam.aspect);
  let dx = (lo[0] - hi[0]) / L, dz = (lo[1] - hi[1]) / L; [dx, dz] = [dx + dz * .35, dz - dx * .35]; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = Math.hypot(dx, dz) || 1, R = (L * .95 + 130) * n, x = m[0] + dx / q * R, z = m[1] + dz / q * R;
  go(V(x, Y(...m) + R * .62, z), V(m[0], Y(...m), m[1])) }
let cord = null;
function snowTex(c){ const k = document.createElement("canvas"); k.width = 256; k.height = 64; const d = k.getContext("2d"); d.fillStyle = "#fbfdff"; d.fillRect(0, 0, 256, 64); for (let i = 14; i < 242; i += 7) { d.fillStyle = "#dde8f2"; d.fillRect(i, 0, 2.4, 64) } d.fillStyle = "#e9f0f7"; d.fillRect(0, 0, 256, 3); d.fillStyle = c; d.fillRect(0, 0, 9, 64); d.fillRect(247, 0, 9, 64); const t = new THREE.CanvasTexture(k); t.wrapT = THREE.RepeatWrapping; t.anisotropy = gl.capabilities.getMaxAnisotropy(); return t }
function startRide(o){
  const lift = o.kind === "lifts", step = Math.max(1, Math.round(18 / (o.len / o.p.length))), c = new THREE.CatmullRomCurve3(lift ? o.rope.map(r => V(r.x, r.y - (o.air ? 1 : -4), r.z)) : o.p.filter((_, i) => i % step === 0 || i === o.p.length - 1).map(q => V(q[0], Y(...q) + 5, q[1]))); if (c.points.length < 2) return; c.arcLengthDivisions = Math.min(3000, c.points.length * 10);
  extra = new THREE.Group(); scene.add(extra);
  if (!lift) {        // a groomed strip on the snow, plus life-size trees beside the run on big mountains
    const p = resample(o.p, Math.max(8, Math.round(o.len / 4))), pos = [], uv = [], ix = [], N = 6; let s = 0;
    p.forEach((q, i) => { const a = p[Math.max(0, i - 3)], b = p[Math.min(p.length - 1, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = -(b[1] - a[1]) / l, uz = (b[0] - a[0]) / l; if (i) s += 4;
      for (let j = 0; j <= N; j++) { const w = (j / N - .5) * 25, x = q[0] + ux * w, z = q[1] + uz * w; pos.push(x, Y(x, z) + .5, z); uv.push(j / N, s / 12); if (i && j < N) { const k = i * (N + 1) + j, h = k - N - 1; ix.push(h, h + 1, k, k, h + 1, k + 1) } } });
    const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); e.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); e.setIndex(ix); e.computeVertexNormals();
    extra.add(new THREE.Mesh(e, new THREE.MeshLambertMaterial({ map: snowTex(COL[o.d]), side: 2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })));
    if (K > 1.25) { const near = new Map(), tl = treeline(), lo = E0; seed = 11; for (let i = 0; i < p.length; i += 2) for (let j = 0; j < 7; j++) { const x = p[i][0] + (rnd() - .5) * 230, z = p[i][1] + (rnd() - .5) * 230, k = Math.round(x / 8) + "," + Math.round(z / 8), t = [x, z, 8 + rnd() * 8, rnd()], r = rnd(); if (!near.has(k) && Math.abs(x) < W / 2 && Math.abs(z) < D / 2 && !mask(x, z) && r < growth(elev(x, z), tl, lo) && near.size < 7000) near.set(k, t) } plant([...near.values()].filter(t => !p.some(q => Math.abs(q[0] - t[0]) < 15 && Math.abs(q[1] - t[1]) < 15)), extra); forest.forEach(f => f.visible = false) }
  }
  const L = c.getLength(); ctl.enabled = false; fly = null; ride = { o, c, L, s: 0, lift, look: null, v: Math.max(17, L / 70) }; document.body.classList.add("ride"); $("h-name").textContent = title(o); paint(); size();
}
function stopRide(back = true){ const o = ride.o; ride = null; drop(extra); extra = null; forest.forEach(f => f.visible = true); ctl.enabled = true; document.body.classList.remove("ride"); size(); paint(); if (back) focus(o) }

/* ---------- name tags ---------- */
let tags = []; const ruler = document.createElement("canvas").getContext("2d");
function setTags(){ $("tags").textContent = ""; tags = items.filter(o => o.name).map(o => { const b = document.createElement("button"); b.textContent = o.name; b.tabIndex = -1; b.onclick = () => pick(o); $("tags").append(b); return { o, b, q: o.p[Math.floor((o.p.length - 1) * (o.kind === "lifts" ? (o.air ? .95 : .5) : .5))], w: 0 } }) }
function styleTags(){ const font = getComputedStyle(document.body).fontFamily; tags.forEach(t => { const o = t.o; t.b.className = (o.kind === "lifts" ? isOpen(o) ? "lift" : o.st === 3 || o.st === 4 ? "wait" : o.st === 0 ? "shut" : "idle" : o.st === 0 ? "shut" : "") + (o === sel ? " on" : ""); t.b.style.color = o.kind === "runs" && o.st !== 0 ? COL[o.d] : ""; ruler.font = "600 13px " + font; t.w = ruler.measureText(o.name).width + 18 });
  tags.sort((a, b) => rank(b.o) - rank(a.o)) }
const rank = o => (o === sel ? 99 : 0) + (isOpen(o) ? 3 : 0) + (o.kind === "lifts" ? (o.air ? 4 : -2) : o.d === 4 ? -1 : 0) + Math.min(2, o.len / 2000);
function placeTags(){
  const w = stage.clientWidth, h = stage.clientHeight, used = [[0, 0, $("head").offsetWidth + 22, $("head").offsetHeight + 22], [0, $("tools").offsetTop - 6, w, h]], p = V(0, 0, 0);
  for (const t of tags) { let show = (names || t.o === sel) && shown(t.o) && used.length < 60;
    if (show) { p.set(t.q[0], Y(...t.q) + (t.o.kind === "lifts" ? 24 : 6) * Math.min(K, 2), t.q[1]).project(cam); const x = (p.x + 1) / 2 * w - t.w / 2, y = (1 - p.y) / 2 * h - 24, r = [x - 3, y - 3, x + t.w + 3, y + 26];
      show = p.z < 1 && x > 2 && r[2] < w - 2 && y > 2 && !used.some(u => r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1]); if (show) { used.push(r); t.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` } }
    if (show !== t.on) t.b.style.display = (t.on = show) ? "block" : "none" }
}

/* ---------- my location (stays on this device, nothing is sent) ---------- */
const me = { watch: null, fix: null, err: "" }, dot = new THREE.Group(); dot.visible = false; scene.add(dot);
const flat = (geo, color, opacity, order) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, side: 2, fog: false })); m.renderOrder = order; dot.add(m); return m };
const halo = flat(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), 0x00a3ff, .28, 10), pin = [flat(new THREE.CylinderGeometry(1, 1, 40, 6).translate(0, 20, 0), 0xffffff, .9, 11), flat(new THREE.SphereGeometry(10, 20, 14).translate(0, 46, 0), 0xffffff, 1, 12), flat(new THREE.SphereGeometry(7.5, 20, 14).translate(0, 46, 0), 0x0090ff, 1, 13)];
const km = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371 };
let unit = store.get("unit") || (/-(US|GB|LR|MM)$/.test(navigator.language) ? "mi" : "km");
const away = k => { const d = unit === "mi" ? k * .621371 : k; return (d < 10 ? d.toFixed(1) : num(d)) + " " + unit };
// A single fix to sort the resort list by distance. Kept in memory only.
let spot = null, spotErr = "", spotBusy = false; const myLL = () => me.fix?.ll || spot;
function locate(){
  if (framed || me.fix || spotBusy) return; if (!isSecureContext || !navigator.geolocation) { spotErr = "https"; return panel() }
  spotBusy = true; const done = (ll, err) => { spotBusy = false; const same = ll && spot && km(ll, spot) < .5; spotErr = ll || spot ? "" : err; if (ll && !same) spot = ll; if (finding && !same) { panel(); if (ll || !spot) $("list").scrollTop = 0 } };
  navigator.geolocation.getCurrentPosition(p => done([p.coords.latitude, p.coords.longitude]), e => done(null, e.code === 1 ? "deny" : "nofix"), { maximumAge: 6e4, timeout: 15000 }); if (!spot) panel();
}
function placeMe(){ const f = me.fix; if (f && cur) { f.x = (f.ll[1] - cur.ll[1]) * cur.k[0]; f.z = -(f.ll[0] - cur.ll[0]) * cur.k[1]; f.on = Math.abs(f.x) < W / 2 && Math.abs(f.z) < D / 2 } dot.visible = !!f?.on; if (!f?.on) return; dot.position.set(f.x, Y(f.x, f.z) + 1, f.z); halo.scale.setScalar(Math.max(8, Math.min(200, f.acc))); pin.forEach(p => p.scale.setScalar(Math.min(K, 2.2))) }
function hereText(){
  const el = $("here"), f = me.fix; el.hidden = !(me.watch != null || me.err); if (el.hidden) return; if (me.err) { el.textContent = T[me.err]; return } if (!f || !cur) { el.textContent = T.wait; return }
  if (!f.on) { el.textContent = T.far(away(km(f.ll, cur.ll))); return }
  // Runs within reach of the fix. When two are about equally close, name both instead of guessing.
  const near = items.filter(o => o.kind === "runs" && o.name).map(o => [Math.min(...o.lines.map(l => Math.min(...l.map(q => Math.hypot(q[0] - f.x, q[1] - f.z))))), o]).filter(n => n[0] < 16 + Math.min(f.acc, 25)).sort((a, b) => a[0] - b[0]);
  const on = near.filter(n => n[0] - near[0][0] < Math.max(6, Math.min(f.acc, 25))).slice(0, 2).map(n => n[1].name + (n[1].st === 0 ? ` (${T.s0})` : ""));
  const lift = items.filter(o => o.air && isOpen(o)).map(o => [Math.hypot(o.p[0][0] - f.x, o.p[0][1] - f.z), o]).sort((a, b) => a[0] - b[0])[0];
  el.textContent = `${on.join(T.or) || T.off} · ${T.elev} ${num(elev(f.x, f.z))} m · ${T.acc} ±${num(f.acc)} m` + (lift ? "\n" + T.nl(title(lift[1]), num(lift[0])) : "");
}
function meOff(err = ""){ if (me.watch != null) navigator.geolocation.clearWatch(me.watch); me.watch = me.fix = null; me.err = err; placeMe(); if (rec) stopRec(); panel() }
const lookMe = () => go(V(me.fix.x + 330, Y(me.fix.x, me.fix.z) + 260, me.fix.z + 110), V(me.fix.x, Y(me.fix.x, me.fix.z) + 75, me.fix.z));
$("b-me").hidden = framed;
$("b-me").onclick = () => me.watch != null ? meOff() : meOn();
function meOn(){
  if (!isSecureContext || !navigator.geolocation) return meOff("https"); me.err = "";
  me.watch = navigator.geolocation.watchPosition(async p => { const first = !me.fix; me.err = ""; me.fix = { ll: [p.coords.latitude, p.coords.longitude], acc: p.coords.accuracy }; placeMe(); addPoint(p);
    if (first && !me.fix.on && !ride) { const n = index.map(r => [km(me.fix.ll, r.ll), r]).sort((a, b) => a[0] - b[0])[0]; if (n && n[0] < 7 && n[1].id !== cur?.id) await load(n[1].id) }   // standing at another resort: open it
    placeMe(); hereText(); if (first && me.fix?.on && !ride) lookMe(); if (first && finding) panel() },
    e => { if (e.code === 1) meOff("deny"); else { me.err = "nofix"; me.fix = null; placeMe(); hereText() } }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
  panel();
}

/* ---------- recording my track (kept in localStorage on this device only, never sent) ---------- */
// A track is { id, n, t, end, p: [lat, lon, seconds from t, ...], len, down, top }. Lengths in m, speed in km/h.
let rec = null, openT = null, trail = null, lock = null, recNote = "", tracks = []; try { tracks = JSON.parse(store.get("tracks")) || [] } catch {}
const keepTracks = () => { try { localStorage.setItem("tracks", JSON.stringify(tracks)); return true } catch { return false } };
const pts = t => { const o = []; for (let i = 0; i < t.p.length; i += 3) o.push([t.p[i], t.p[i + 1], t.p[i + 2]]); return o };
const gap = (a, b) => b[2] - a[2] > 60 && km(a, b) > .15;       // the phone slept: the way between is unknown, so it is neither drawn nor counted
const xz = q => [(q[1] - cur.ll[1]) * cur.k[0], -(q[0] - cur.ll[0]) * cur.k[1]], onMap = ([x, z]) => Math.abs(x) < W / 2 && Math.abs(z) < D / 2;
function measure(t){
  const l = pts(t), here = cur?.id === t.id; let len = 0, down = 0, top = 0, ref = null, w = 0;
  l.forEach((q, i) => { const a = l[i - 1], cut = a && gap(a, q); if (a && !cut) len += km(a, q) * 1000; if (cut) { ref = null; w = i }
    while (w < i - 1 && q[2] - l[w + 1][2] >= 5) w++; if (q[2] - l[w][2] >= 5 && q[2] - l[w][2] < 30) top = Math.max(top, km(l[w], q) / (q[2] - l[w][2]) * 3600);
    if (here) { const s = xz(q); if (!onMap(s)) return; const h = elev(...s); if (ref === null || h > ref) ref = h; else if (ref - h > 4) { down += ref - h; ref = h } } });
  t.len = Math.round(len); t.top = Math.round(top); if (here) t.down = Math.round(down);
}
const trackText = t => `${Math.round((t.end - t.t) / 6e4)} ${T.min} · ${T.dist} ${(t.len / 1000).toFixed(1)} km` + (t.down ? ` · ${T.down} ${num(t.down)} m` : "") + (t.top ? ` · ${T.top} ${t.top} km/h` : "");
function recText(){ $("rec").hidden = !rec && !recNote; $("rec").textContent = rec ? `${T.recon} · ${trackText({ ...rec, end: Date.now() })}\n${T.keep}` : recNote ? T[recNote] : ""; $("b-rec").textContent = rec ? T.recend : T.rec; $("b-rec").setAttribute("aria-pressed", !!rec) }
setInterval(() => rec && recText(), 10000);
const note = k => { recNote = k; recText(); setTimeout(() => { recNote = ""; recText() }, 7000) };
async function awake(){ if (rec && !document.hidden) try { lock = await navigator.wakeLock.request("screen"); if (!rec) lock.release() } catch {} }
document.addEventListener("visibilitychange", () => { if (document.hidden) saveRec(); else awake() }); addEventListener("pagehide", () => saveRec());
let recAt = 0; function saveRec(){ if (rec) { store.set("rec", JSON.stringify(rec)); recAt = Date.now() } }     // survives a reload or a closed tab
function startRec(){ if (rec) return; rec = { id: null, n: "", t: Date.now(), end: Date.now(), p: [], len: 0, down: 0, top: 0 }; openT = null; recNote = ""; if (me.watch == null) meOn(); if (me.watch == null) rec = null; awake(); drawTrack(); panel() }
function addPoint(g){
  const f = me.fix; if (!rec || f.acc > 35) return; if (!rec.id && f.on) { rec.id = cur.id; rec.n = cur.n }
  const s = Math.round((g.timestamp - rec.t) / 1000), n = rec.p.length, last = n ? rec.p.slice(n - 3) : null, d = last ? km(last, f.ll) * 1000 : 0; if (s < 0) return;
  if (last && (s <= last[2] || d < Math.max(5, f.acc * .4) || d / (s - last[2]) > 45)) return;     // standing still, or a jump no skier makes
  rec.p.push(+f.ll[0].toFixed(5), +f.ll[1].toFixed(5), s); rec.end = g.timestamp; measure(rec); if (Date.now() - recAt > 10000) saveRec(); drawTrack(); recText();
}
function file(t){ if (t.p.length < 6) return "short"; measure(t); tracks.unshift(t); if (keepTracks()) return ""; tracks.shift(); return "full" }
function stopRec(){
  const t = rec; saveRec(); rec = null; lock?.release?.().catch(() => {}); lock = null; const bad = file(t); if (bad !== "full") try { localStorage.removeItem("rec") } catch {}
  if (bad) { if (!me.err) note(bad) } else { openT = t; tab = "log"; finding = false; if (sel) pick(null); navigator.storage?.persist?.() } drawTrack(); panel();
}
$("b-rec").hidden = framed; $("b-rec").onclick = () => rec ? stopRec() : startRec();
function resumeRec(){ let t; try { t = JSON.parse(store.get("rec")) } catch {} if (!t?.p) return; if (Date.now() - t.end < 9e5) { rec = t; meOn(); if (me.watch == null) stopRec(); awake() } else if (file(t) !== "full") try { localStorage.removeItem("rec") } catch {} }
function drawTrack(){
  if (trail) { drop(trail); trail = null } const t = rec || openT; if (!t || !cur || t.id !== cur.id) return;
  const l = pts(t), v = [], w = 4.5 * Math.min(K, 2.2);
  for (let i = 1; i < l.length; i++) { if (gap(l[i - 1], l[i])) continue; const a = xz(l[i - 1]), b = xz(l[i]), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.ceil(L / 12), ux = -(b[1] - a[1]) / L * w, uz = (b[0] - a[0]) / L * w; if (!onMap(a) || !onMap(b)) continue;
    for (let j = 0; j < n; j++) { const c = [0, 1].map(k => { const f = (j + k) / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, y = Y(x, z) + 3; return [[x + ux, y, z + uz], [x - ux, y, z - uz]] }); v.push(...c[0][0], ...c[0][1], ...c[1][0], ...c[1][0], ...c[0][1], ...c[1][1]) } }
  if (!v.length) return; const e = new THREE.BufferGeometry(); e.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  trail = new THREE.Mesh(e, new THREE.MeshBasicMaterial({ color: "#ff7a1a", side: 2, transparent: true, opacity: .92, depthTest: false, fog: false })); trail.renderOrder = 9; trail.frustumCulled = false; scene.add(trail);
}
function listTracks(){ return tracks.map((t, i) => `<div class="tr${t === openT ? " on" : ""}"><button data-t="${i}"><span>${esc(t.n || T.out)}<small>${new Date(t.t).toLocaleString(lang === "ko" ? "ko-KR" : "en-CA", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</small><small>${trackText(t)}</small></span></button><button data-x="${i}" aria-label="${T.del}">×</button></div>`).join("") + `<p>${tracks.length ? "" : T.nolog + ". "}${T.priv}</p>` }
async function openTrack(t){ openT = t; if (t.id && t.id !== cur?.id) { await load(t.id, true); measure(t); keepTracks() } drawTrack(); panel(); if (t.id && t.id === cur?.id) home() }
function dropTrack(t){ if (!confirm(T.delq)) return; tracks = tracks.filter(x => x !== t); keepTracks(); if (openT === t) openT = null; drawTrack(); panel() }

/* ---------- panel ---------- */
const num = n => Math.round(n).toLocaleString();
const title = o => o.name || (o.kind === "lifts" ? T.type[o.type] : T.d[o.d]);
const color = o => o.kind === "lifts" ? isOpen(o) ? "#d23c2b" : o.st === 3 || o.st === 4 ? "#e09000" : o.st === 0 ? "#aaa5ba" : "#4d4a70" : o.st === 0 ? "#aaa5ba" : COL[o.d];
const icon = o => { const c = color(o); const s = o.kind === "lifts" ? `<path d="M2 14 16 4M9 9v5M5 14h8" stroke="${c}" stroke-width="2.4" fill="none"/>` : o.d === 1 ? `<circle cx="9" cy="9" r="7" fill="${c}"/>` : o.d === 2 ? `<path d="M2.5 2.5h13v13h-13z" fill="${c}"/>` : o.d === 3 ? `<path d="M9 0l8 9-8 9-8-9z" fill="${c}"/>` : o.d === 5 ? `<path d="M4.5 3l4.5 6-4.5 6L0 9zM13.500 3l4.500 6-4.500 6L9 9z" fill="${c}"/>` : o.d === 4 ? `<path d="M1 14Q9 14 14 4h3v11H1z" fill="${c}"/>` : `<path d="M3 9h12" stroke="${c}" stroke-width="4"/>`; return `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">${s}</svg>` };
const word = o => o.st === null ? T.sn : T[(o.kind === "lifts" ? "l" : "s") + o.st] || T.s0;
const cls = o => o.st === 0 ? "shut" : o.st === null ? "none" : o.st > 2 ? "wait" : "";
const fold = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const KOR = { "british-columbia": "브리티시컬럼비아", ontario: "온타리오", quebec: "퀘벡", alberta: "앨버타", colorado: "콜로라도", utah: "유타", vermont: "버몬트", california: "캘리포니아", "new-york": "뉴욕", whistler: "휘슬러", "blue-mountain": "블루마운틴", moonstone: "문스톤", tremblant: "트랑블랑 몽트랑블랑", banff: "밴프", louise: "레이크루이스", vail: "베일", aspen: "아스펜", mammoth: "맘모스", "park-city": "파크시티", breckenridge: "브레켄리지", horseshoe: "호스슈", "snow-valley": "스노우밸리", killington: "킬링턴", stowe: "스토우", "jackson-hole": "잭슨홀", "big-sky": "빅스카이", revelstoke: "레벨스톡", cypress: "사이프러스", grouse: "그라우스" };
const hay = r => { const s = r.id + " " + r.r.toLowerCase().replace(/ /g, "-"); return fold(r.n + " " + r.r) + Object.entries(KOR).filter(([k]) => s.includes(k)).map(e => e[1]).join(" ").normalize("NFD") };
function listResorts(q){
  const at = myLL(), L = q ? index.filter(r => hay(r).includes(fold(q).normalize("NFD"))) : index;
  const row = r => `<button data-r="${esc(r.id)}" class="${r.id === cur?.id ? "on" : ""}"><span>${esc(r.n)}<small>${at ? esc(r.r) + " · " : ""}${T.rl(r.runs, r.lifts)}</small></span>${snap[r.feed] ? `<em>${T.live}</em>` : ""}${at ? `<strong>${away(km(at, r.ll))}</strong>` : ""}</button>`;
  if (!L.length) return "";
  if (at) return `<div class="near"><h3>${T.near}<small>${T.line}</small></h3>${["km", "mi"].map(u => `<button data-u="${u}" aria-pressed="${u === unit}">${u}</button>`).join("")}</div>` + L.map(r => [km(at, r.ll), r]).sort((a, b) => a[0] - b[0]).map(x => row(x[1])).join("");
  const why = spotBusy ? T.wait : spotErr ? T[spotErr] : "";
  let last = ""; return (why ? `<p role="status">${why}</p>` : "") + L.map(r => { const h = r.r !== last ? `<h3>${esc(r.r)}</h3>` : ""; last = r.r; return h + row(r) }).join("");
}
const TINTS = ["sky", "blush", "mint", "lilac"], tint = s => `var(--${TINTS[[...s].reduce((n, c) => n + c.charCodeAt(0), 0) % 4]})`;   // one pastel per state or province
function panel(){
  T = TXT[lang]; document.documentElement.lang = lang; $("lang").textContent = lang === "ko" ? "English" : "한국어"; const nm = cur ? cur.n : T.title;
  $("panel").style.setProperty("--tint", cur ? tint(cur.r) : "");
  $("name").textContent = nm; $("fresh").textContent = T.fresh; $("r-name").textContent = nm; $("b-resort").setAttribute("aria-expanded", finding); $("panel").classList.toggle("find", finding);
  $("tabs").hidden = $("sum").hidden = finding; $("q").hidden = !finding && tab === "log"; recText(); $("q").placeholder = finding ? T.findm : tab === "runs" ? T.findr : T.findl;
  $("tabs").innerHTML = ["runs", "lifts", ...(framed ? [] : ["log"])].map(k => `<button role="tab" data-k="${k}" aria-selected="${k === tab}">${T[k]}</button>`).join("");
  const all = items.filter(o => o.kind === tab && (o.name || tab === "lifts")), known = all.filter(o => o.st !== null), q = $("q").value.trim();
  // Totals come from the resort's own list, which can hold more names than the map does.
  const log = tab === "log", tot = status && !log && (status.tot?.[tab] || [status[tab].filter(x => x[1] === 1).length, status[tab].length]);
  $("sum").innerHTML = log ? T.nlog(tracks.length) : status ? T.of(...tot) + (status.base ? ` &nbsp; ${T.base} ${esc(status.base)}` : "") + `<i><u style="width:${tot[1] ? tot[0] / tot[1] * 100 : 0}%"></u></i>` : T.total(all.length) + T.none;
  if (finding) $("list").innerHTML = listResorts(q) || `<p>${T.nohit}</p>`;
  else if (log) $("list").innerHTML = listTracks();
  else { const ord = { 1: 0, 2: 0, 3: 1, 4: 1, 0: 2 }, L = all.filter(o => (!q || fold(title(o)).includes(fold(q))) && (!onlyOpen || !status || isOpen(o))).sort((a, b) => (ord[a.st] ?? 3) - (ord[b.st] ?? 3) || (a.d || 0) - (b.d || 0) || title(a).localeCompare(title(b), undefined, { numeric: true }));
    $("list").innerHTML = L.map(o => `<button data-id="${o.id}" class="${cls(o)}${o === sel ? " on" : ""}">${icon(o)}<span>${esc(title(o))}</span>${status ? `<em>${word(o)}</em>` : `<em style="color:var(--mute)">${num(o.len)} m</em>`}</button>`).join("") || `<p>${T.nohit}</p>` }
  $("b-me").textContent = T.me; $("b-me").setAttribute("aria-pressed", me.watch != null); hereText();
  $("b-home").textContent = T.home; $("b-open").textContent = T.only; $("b-open").hidden = !status; $("b-names").textContent = T.names; $("b-ex").textContent = T.ex + " " + ex + "×"; $("h-stop").textContent = T.stop;
  $("b-open").setAttribute("aria-pressed", onlyOpen); $("b-names").setAttribute("aria-pressed", names);
  if (status) { const d = new Date(status.t); $("stamp").textContent = `${T.asof} ${d.toLocaleString(lang === "ko" ? "ko-KR" : "en-CA", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}` + (Date.now() - d > 18 * 36e5 ? ` · ${T.old}` : "") } else $("stamp").textContent = cur ? T.none : "";
  $("foot").innerHTML = (status ? `${T.src}: ` + (status.src ? `<a href="${esc(status.src)}">${esc(new URL(status.src).host)}</a><br>` : `<a href="https://github.com/jacobschulman/ski-run-scraper">ski-run-scraper</a><br>`) : "") + (saved ? `${T.saved}<br>` : "") + `${T.geo} ${T.terr}`; netText();
  card();
}
function card(){
  const c = $("card"), o = finding ? null : sel; $("panel").classList.toggle("sel", !!o); if (!o) { c.style.display = "none"; return } c.style.display = "block"; const lift = o.kind === "lifts";
  c.innerHTML = `<button class="x" id="c-x" aria-label="Close">×</button><h2>${esc(title(o))}</h2><div class="st" style="color:${isOpen(o) ? "var(--go)" : o.st > 2 ? "#6b4700" : "#5d5873"}">${word(o)} · ${lift ? (o.seats ? T.seats(o.seats) + " " : "") + T.type[o.type] : T.d[o.d]}</div><dl><div><dt>${T.len}</dt><dd>${num(o.len)} m</dd></div><div><dt>${T.drop}</dt><dd>${num(o.drop)} m</dd></div><div><dt>${T.avg}</dt><dd>${num(o.avg)}%</dd></div><div><dt>${T.max}</dt><dd>${num(o.max)}%</dd></div></dl><svg id="prof"></svg><button class="go" id="c-go">${lift ? T.lift : T.ride}</button>`;
  $("c-x").onclick = () => pick(null); $("c-go").onclick = () => startRide(o);
  const s = $("prof"), w = s.clientWidth, h = s.clientHeight, lo = Math.min(...o.e), hi = Math.max(...o.e), pad = 60, k = Math.min((h - 26) / (hi - lo || 1), (w - pad * 2) / o.len * 1.6), X = d => pad + d / o.len * (w - pad * 2), Z = e => h - 6 - (e - lo) * k;
  const l = o.e.map((e, i) => `${X(o.s[i]).toFixed(1)},${Z(e).toFixed(1)}`).join(" "), n = o.e.length - 1;
  s.innerHTML = `<polygon points="${pad},${h} ${l} ${w - pad},${h}" fill="#fff"/><polyline points="${l}" fill="none" stroke="${color(o)}" stroke-width="3"/><text x="${pad - 6}" y="${Math.min(h - 3, Z(o.e[0]) + 5)}" text-anchor="end" font-size="13" fill="#5d5873">${num(o.e[0])} m</text><text x="${w - pad + 6}" y="${Math.min(h - 3, Z(o.e[n]) + 5)}" font-size="13" fill="#5d5873">${num(o.e[n])} m</text>`;
}
function pick(o){ const was = sel; sel = o; if (o) { tab = o.kind; finding = false; if (openT) { openT = null; drawTrack() } } paint(); if (was?.kind === "lifts" || o?.kind === "lifts") build(); panel(); styleTags(); if (o) focus(o); $("list").querySelector(".on")?.scrollIntoView({ block: "nearest" }) }

/* ---------- loading a resort ---------- */
const wait = () => new Promise(r => setTimeout(r, 30));
async function load(id, track){
  const r = index.find(x => x.id === id); if (!r) return; const job = ++busy; $("load").hidden = false; $("load-t").textContent = T.load; if (ride) stopRide(false);
  try { packs[r.f] = packs[r.f] || getJSON("data/" + r.f); const list = await packs[r.f]; if (job !== busy) return; await wait();
    cur = list.find(x => x.id === id); sel = null; finding = false; onlyOpen = false; if (!track) { openT = null; if (tab === "log") tab = "runs" } $("q").value = "";
    const s = snap[cur.feed]; status = s && Date.now() - Date.parse(s.t) < 4 * 864e5 ? s : null; ex = cur.v < 350 ? 1.5 : 1;
    setTerrain(); setItems(); applyStatus(); setTrees();
    S = Math.min(gl.capabilities.maxTextureSize, SP < 3000 ? 2048 : 3072) / SP; cv.width = Math.round(W * S); cv.height = Math.round(D * S); tex?.dispose(); tex = new THREE.CanvasTexture(cv); tex.anisotropy = gl.capabilities.getMaxAnisotropy();
    scene.fog.near = SP * 1.1; scene.fog.far = SP * 3.6; ctl.minDistance = 60; ctl.maxDistance = SP * 1.9; paint(); build(); setTags(); styleTags(); placeMe(); size(); panel(); home(true); $("list").scrollTop = 0;
    store.set("resort", id); if (location.hash.slice(1) !== id) history.replaceState(null, "", "#" + id); $("load").hidden = true; live(job); checkNet();
  } catch (e) { delete packs[r.f]; if (job === busy) $("load-t").textContent = T.fail; console.error(e) }
}
function refresh(){ applyStatus(); paint(); build(); styleTags(); const y = $("list").scrollTop; panel(); $("list").scrollTop = y }
let liftFeed = null, liftAt = 0;
async function live(job){          // newest report; keeps the bundled one when the feed cannot be reached
  const k = cur.feed; if (!k || framed) return;
  if (k === "moonstone") {      // written hourly into this repository; read there because such commits do not rebuild GitHub Pages
    const user = location.hostname.match(/^(.+)\.github\.io$/)?.[1]; if (!user) return; const repo = location.pathname.split("/")[1] || location.hostname;
    try { const s = await getJSON(`https://raw.githubusercontent.com/${user}/${repo}/HEAD/moonstone.json`); if (job !== busy || Date.now() - Date.parse(s.t) > 4 * 864e5 || (status && Date.parse(s.t) <= Date.parse(status.t))) return; status = s; keep(k, s); refresh() } catch {} return;
  }
  try { if (!liftFeed || Date.now() - liftAt > 3e5) { liftFeed = getJSON(FEED + "latest-lifts.json"); liftAt = Date.now() } const l = (await liftFeed)[k]; if (!l) return; const t = (l.lifts || []).map(x => x.lastUpdated).filter(Boolean).sort().pop(); if (!t || Date.now() - Date.parse(t) > 4 * 864e5) return;
    const day = n => new Date(Date.parse(l.date + "T12:00Z") - n * 864e5).toISOString().slice(0, 10); let tr; try { tr = await getJSON(`${FEED}${k}/terrain/${day(0)}.json`) } catch { tr = await getJSON(`${FEED}${k}/terrain/${day(1)}.json`) }
    if (job !== busy) return; status = { t, runs: readTerrain(tr), lifts: readLifts(l) }; keep(k, status); refresh();
  } catch (e) { liftFeed = null }
}

/* ---------- offline ---------- */
// The last live report of each resort stays on this device, so it can be shown, with its time, without a connection.
const keep = (k, s) => { snap[k] = s; store.set("status:" + k, JSON.stringify(s)) };
function useKept(){ for (const k of new Set(index.map(r => r.feed).filter(Boolean))) try { const s = JSON.parse(store.get("status:" + k)); if (s && !(Date.parse(s.t) <= Date.parse(snap[k]?.t))) snap[k] = s } catch {} }
let offline = false, saved = false, savedNote = false, retry = 0;
function netText(){ $("net").hidden = !offline && !savedNote; $("net").textContent = offline ? T.offline : T.saved }
function setOffline(v){ clearTimeout(retry); if (v) retry = setTimeout(checkNet, 15000); if (v === offline) return; offline = v; netText(); if (!v) { saveMaps(); if (cur) { liftAt = 0; live(busy) } } }
async function checkNet(){       // navigator.onLine misses Wi-Fi without internet, so ask the server too
  if (!navigator.onLine) return setOffline(true);
  try { const r = await fetch("moonstone.json", { cache: "no-cache" }); setOffline(r.headers.get("x-saved") === "offline") } catch { setOffline(true) }
}
addEventListener("offline", () => setOffline(true)); addEventListener("online", checkNet);
const sw = navigator.serviceWorker, saveMaps = () => sw?.ready.then(r => r.active.postMessage("save"));
if (sw) {
  sw.addEventListener("message", e => { if (!e.data?.saved || saved) return; saved = true; panel();
    if (!store.get("saved")) { store.set("saved", "1"); savedNote = true; netText(); setTimeout(() => { savedNote = false; netText() }, 10000) } });
  const start = () => { sw.register("sw.js", { updateViaCache: "none" }).then(r => navigator.onLine && r.active && r.update()).catch(e => console.warn("Offline support is off:", e)); saveMaps() };
  document.readyState === "complete" ? start() : addEventListener("load", start);
  let had = !!sw.controller;      // false on the very first visit, when there is no older version to replace
  sw.addEventListener("controllerchange", () => { saveMaps(); if (had) { $("fresh").hidden = false; panel() } had = true });      // a new version has its own maps to save
  $("fresh").onclick = () => { $("fresh").disabled = true; location.reload() };      // a recording in progress is saved and carries on
  let asked = Date.now(); const ask = () => { if (document.hidden || !navigator.onLine || Date.now() - asked < 6e4) return; asked = Date.now(); sw.getRegistration().then(r => r?.update()).catch(() => {}) };
  document.addEventListener("visibilitychange", ask); setInterval(ask, 6e5);      // also look when the app comes back to the front, and every 10 minutes
}

$("tabs").onclick = e => { const k = e.target.dataset.k; if (k) { tab = k; if (openT && k !== "log") { openT = null; drawTrack() } $("q").value = ""; panel(); $("list").scrollTop = 0 } };
$("list").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.u) { unit = b.dataset.u; store.set("unit", unit); panel() } else if (b.dataset.t) openTrack(tracks[+b.dataset.t]); else if (b.dataset.x) dropTrack(tracks[+b.dataset.x]); else if (b.dataset.r) load(b.dataset.r); else pick(items[+b.dataset.id]) };
$("b-resort").onclick = () => { finding = !finding; $("q").value = ""; panel(); if (finding && !myLL()) $("list").querySelector(".on")?.scrollIntoView({ block: "center" }); else $("list").scrollTop = 0; if (finding) locate() };
$("q").oninput = () => { panel(); $("list").scrollTop = 0 };
$("lang").onclick = () => { lang = lang === "ko" ? "en" : "ko"; store.set("lang", lang); panel() };
$("b-home").onclick = () => { if (sel) pick(null); home() };
$("b-open").onclick = () => { onlyOpen = !onlyOpen; paint(); build(); panel() };
$("b-names").onclick = () => { names = !names; panel() };
$("b-ex").onclick = () => { ex = ex === 1 ? 1.5 : ex === 1.5 ? 2 : 1; build(); placeMe(); panel(); sel ? focus(sel) : home() };
$("h-stop").onclick = () => stopRide(); addEventListener("keydown", e => { if (e.key === "Escape") ride ? stopRide() : sel && pick(null) });
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (h && h !== cur?.id) load(h) });

let down; const ray = new THREE.Raycaster();
gl.domElement.addEventListener("pointerdown", e => { down = [e.clientX, e.clientY]; fly = null });
gl.domElement.addEventListener("pointerup", e => { if (ride || !ground || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  const r = gl.domElement.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam);
  const h = ray.intersectObject(ground)[0]; if (!h) return; let best = null, bd = 17 * Math.min(K, 2.5);
  items.forEach(o => { if (o.kind === "lifts" || !shown(o)) return; o.lines.forEach(l => l.forEach(q => { const d = Math.hypot(q[0] - h.point.x, q[1] - h.point.z); if (d < bd) { bd = d; best = o } })) }); if (best) pick(best) });

function size(){ const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; gl.setSize(w, h); cam.aspect = w / h; cam.fov = ride ? 62 : 42; cam.near = ride ? 1 : Math.max(2, SP / 900); cam.far = SP * 6; cam.updateProjectionMatrix() }
const stageRO = new ResizeObserver(size); stageRO.observe(stage);

let last = 0;
function frame(now){
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!ground) return;
  if (!calm) moveChairs(now / 1000 || .001);
  if (ride) { ride.s += dt * ride.v; const u = Math.min(1, ride.s / ride.L), p = ride.c.getPointAt(u), q = ride.c.getPointAt(Math.min(1, u + Math.max(45, ride.v * 2) / ride.L));
    if (u < .97 || !ride.look) { q.y -= ride.lift ? 6 : 3; ride.look = ride.look ? ride.look.lerp(q, 1 - Math.exp(-dt * 5)) : q }
    cam.position.copy(p); cam.lookAt(ride.look); $("h-bar").style.width = u * 100 + "%"; $("h-num").textContent = `${T.ground} ${num(elev(p.x, p.z))} m · ${num(ride.o.len * u)} / ${num(ride.o.len)} m`; if (u >= 1) stopRide();
  } else {
    if (fly) { fly.t = Math.min(1, fly.t + dt / 1.1); const k = fly.t < .5 ? 2 * fly.t ** 2 : 1 - 2 * (1 - fly.t) ** 2; cam.position.lerpVectors(fly.a, fly.b, k); ctl.target.lerpVectors(fly.c, fly.d, k); if (fly.t === 1) fly = null }
    ctl.update(); const c = cam.position; if (Math.abs(c.x) < W / 2 && Math.abs(c.z) < D / 2) { const m = Y(c.x, c.z) + 8; if (c.y < m) c.y = m } placeTags();
  }
  gl.render(scene, cam);
}
panel(); requestAnimationFrame(frame);
Promise.all([getJSON("data/index.json"), getJSON("status.json", { cache: "no-cache" }).catch(() => ({})), getJSON("moonstone.json", { cache: "no-cache" }).catch(() => null)]).then(([i, s, m]) => { index = i; snap = s; if (m) snap.moonstone = m; useKept(); checkNet(); const has = x => x && index.some(r => r.id === x), h = location.hash.slice(1), o = store.get("resort"); load(has(h) ? h : has(o) ? o : "mount-st-louis-moonstone").then(resumeRec) }).catch(() => $("load-t").textContent = T.fail);
}
}
