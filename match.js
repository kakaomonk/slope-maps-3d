// Matches run and lift names in a status report to names on the map. Works in the browser and in Node.
// Status codes: 1 open, 2 partly open, 0 closed, 3 opens later today, 4 on hold, null unknown.
(root => {
  const DROP = { runs: /\b(terrain park|the|run|runs|trail|ski|slope)\b/g, lifts: /\b(the|lift|lifts|chair|chairlift|express|xpress|exp|hsq|hs|high|speed|quad|triple|double|six|pack|sixpack|gondola|detachable|telecabine|telesiege|tapis|magique|bahn|fixed|grip|\d+)\b/g };
  const ALT = { mtn: "mountain", mt: "mount", ft: "fort", st: "saint", ste: "sainte", jct: "junction", cg: "", xing: "crossing", no: "" };
  const PART = /\b(upper|lower|middle|mid|top|bottom|haut|bas|haute|basse|superieure?|inferieure?)\b/g;
  const flat = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/['’`.]/g, "").replace(/([a-z])(\d)/g, "$1 $2").replace(/[^a-z0-9]+/g, " ").trim().split(" ").map(w => w in ALT ? ALT[w] : w).join(" ");
  const sig = s => s.split(" ").filter(w => w && w !== "and").sort().join(" ");
  const keys = (name, kind) => { const f = flat(name), a = sig(f), b = sig(f.replace(DROP[kind], " ")) || (f.match(/\d+/g) || []).join(" ") || a; return [a, b, sig(f.replace(DROP[kind], " ").replace(PART, " ")) || b, b.replace(/ /g, "")] };
  const blend = l => { const s = new Set(l); return s.size === 1 ? l[0] : s.has(1) || s.has(2) ? 2 : s.has(3) ? 3 : s.has(4) ? 4 : 0 };
  root.matchStatus = (names, list, kind) => {
    const rows = list.map(([n, s]) => ({ k: keys(n, kind), n, s, used: false }));
    const by = i => { const m = new Map(); rows.forEach(r => { const k = r.k[i]; if (k) (m.get(k) || m.set(k, []).get(k)).push(r) }); return m }, maps = [0, 1, 3, 2].map(i => [i, by(i)]);
    const out = names.map(n => { if (!n) return null; const k = keys(n, kind);
      for (const [i, m] of maps) { const hit = m.get(k[i]); if (hit) { hit.forEach(r => r.used = true); return blend(hit.map(r => r.s)) } } return null });
    return { out, unmatched: rows.filter(r => !r.used).map(r => [r.n, r.s]) };
  };
  root.readTerrain = j => { const runs = []; (j.GroomingAreas || []).forEach(a => (a.Trails || []).forEach(t => { if (t.Name && t.TrailType !== "Nordic") runs.push([t.Name.trim().replace(/^[A-Z]{2}\.\s+/, ""), t.IsOpen ? 1 : 0]) })); return runs };
  root.readLifts = l => (l.lifts || []).map(x => [x.name, { open: 1, closed: 0, scheduled: 3, hold: 4 }[String(x.status).toLowerCase()] ?? 0]);
})(typeof window === "undefined" ? globalThis : window);
