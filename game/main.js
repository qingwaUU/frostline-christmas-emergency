// FROSTLINE game loop: walk or drive the valley, follow Ingrid's dispatch,
// complete 36 rescue tasks, relight five districts, outlast the storm.
"use strict";
const SAVE_KEY = "frostline-save-v1";
const G = {
  time: 0, zoom: 1, storm: 2, missionIdx: 0, missions: buildMissions(),
  player: { x: 1080, y: 940, vx: 0, vy: 0 }, vehicle: null, moving: false,
  cam: { x: 1150, y: 900 }, power: { market: false, harbor: false, castle: true, station: true, pine: false },
  score: 0, parcels: 0, upgrades: 0, keys: {}, mapOpen: false, radioIdx: 0, trialGate: 0, trialStart: 0,
};
const $ = id => document.getElementById(id);
const view = $("view"), vctx = view.getContext("2d");
function saveGame() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({
    missionIdx: G.missionIdx, power: G.power, score: G.score, parcels: G.parcels,
    upgrades: G.upgrades, storm: G.storm, px: G.player.x, py: G.player.y })); } catch (e) { /* private mode */ }
}
function loadGame() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); if (!s) return;
    G.missionIdx = Math.min(s.missionIdx || 0, 35); G.power = s.power || G.power;
    G.score = s.score || 0; G.parcels = s.parcels || 0; G.upgrades = s.upgrades || 0;
    G.storm = s.storm || 2; G.player.x = s.px || G.player.x; G.player.y = s.py || G.player.y;
  } catch (e) { /* fresh start */ }
}
function beep(freq, dur) {
  try {
    const ac = beep.ac || (beep.ac = new (window.AudioContext || window.webkitAudioContext)());
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = freq; o.type = "triangle"; g.gain.value = .06;
    o.connect(g); g.connect(ac.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + dur);
    o.stop(ac.currentTime + dur);
  } catch (e) { /* no audio */ }
}
function toast(text) {
  const t = $("toast"); t.textContent = text; t.classList.remove("hidden");
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.add("hidden"), 2600);
}
function showBanner(title, sub) {
  $("bannerTitle").textContent = title; $("bannerSub").textContent = sub;
  $("banner").classList.remove("hidden");
  clearTimeout(showBanner.timer); showBanner.timer = setTimeout(() => $("banner").classList.add("hidden"), 4200);
}
function refreshHud() {
  const m = G.missions[G.missionIdx];
  $("stormLevel").textContent = ["I","II","III","IV","V"][G.storm - 1];
  $("stormPips").innerHTML = [1,2,3,4,5].map(i => `<i class="${i <= G.storm ? "on" : ""}"></i>`).join("");
  if (m) {
    $("missionCount").textContent = `${m.n} / 36`;
    $("missionTitle").textContent = m.title;
    $("missionText").textContent = m.text;
    $("progressFill").style.width = `${(G.missionIdx / 36) * 100 + 3}%`;
  } else {
    $("missionCount").textContent = "36 / 36";
    $("missionTitle").textContent = "Valley saved — Merry Christmas";
    $("missionText").textContent = "All 36 tasks complete. Free-roam the lit valley, captain.";
    $("progressFill").style.width = "100%";
  }
  $("districtList").innerHTML = DISTRICTS.map(d =>
    `<div class="districtRow ${G.power[d.id] ? "" : "dark"}"><span>${d.name}</span><b>${G.power[d.id] ? "⚡ LIT" : "✕ DARK"}</b></div>`).join("")
    + `<div class="districtRow"><span>Rescue score</span><b>${G.score}</b></div>`
    + `<div class="districtRow"><span>Gift parcels</span><b>${G.parcels} / 24</b></div>`;
  $("modeLabel").textContent = G.vehicle
    ? `DRIVING · ${G.vehicle.name} · garage upgrades ${G.upgrades}`
    : "ON FOOT · Rescue Captain";
}
function completeMission() {
  const m = G.missions[G.missionIdx]; if (!m) return;
  const d = Math.hypot(G.player.x - m.x, G.player.y - m.y);
  if (d > 130) { toast(`Too far — follow the amber route (${Math.round(d / 4)} m)`); return; }
  G.score += m.reward * G.storm;
  if (m.kind === "power" || G.missionIdx % 7 === 6) {
    if (!G.power[m.district]) {
      G.power[m.district] = true;
      const name = DISTRICTS.find(x => x.id === m.district).name;
      showBanner("DISTRICT RESTORED ⚡", `${name} lights are back on — windows glowing valley-wide`);
    }
  }
  G.missionIdx++;
  G.storm = Math.min(5, 2 + Math.floor(G.missionIdx / 9));
  G.radioIdx = (G.radioIdx + 1) % RADIO_LINES.length;
  $("radioText").textContent = "“" + RADIO_LINES[G.radioIdx] + "”";
  beep(880, .25); setTimeout(() => beep(1174, .35), 140);
  toast(`Task complete +${m.reward * G.storm} · ${Math.min(G.missionIdx + 1, 36)} / 36`);
  saveGame(); refreshHud();
}
function toggleVehicle() {
  if (G.vehicle) { G.player.x = G.vehicle.x + 60; G.player.y = G.vehicle.y + 40; G.vehicle = null; toast("On foot"); }
  else {
    let best = null, bd = 150;
    for (const v of VEHICLES) { const d = Math.hypot(G.player.x - v.x, G.player.y - v.y); if (d < bd) { bd = d; best = v; } }
    if (best) { G.vehicle = best; toast(`Driving ${best.name} — WASD to drive, E to step out`); beep(523, .18); }
    else toast("No vehicle nearby — six rescue vehicles wait across the valley");
  }
  refreshHud();
}
function garageUpgrade() {
  const g = LANDMARKS.find(l => l.id === "garage");
  if (Math.hypot(G.player.x - g.x, G.player.y - g.y) > 220) { toast("Garage upgrades happen at the Rescue Garage"); return; }
  G.upgrades++; toast(`Garage upgrade ${G.upgrades}: snow tyres + engine tune for all 6 vehicles`);
  beep(659, .2); saveGame(); refreshHud();
}
function update(dt) {
  G.time += dt;
  const k = G.keys;
  let ix = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0);
  let iy = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0);
  // screen axes -> world axes for the isometric view
  const wx = ix + iy, wy = iy - ix;
  const len = Math.hypot(wx, wy) || 1;
  G.moving = !!(ix || iy);
  if (G.vehicle) {
    const v = G.vehicle, top = v.speed * (1 + G.upgrades * .12);
    v.vx = (v.vx || 0) + (wx / len) * top * 2.2 * dt * (G.moving ? 1 : 0);
    v.vy = (v.vy || 0) + (wy / len) * top * 2.2 * dt * (G.moving ? 1 : 0);
    const damp = Math.pow(1 - v.grip * .86, dt * 3);
    v.vx *= damp; v.vy *= damp;
    const sp = Math.hypot(v.vx, v.vy);
    if (sp > top) { v.vx *= top / sp; v.vy *= top / sp; }
    v.x = Math.max(60, Math.min(WORLD.w - 60, v.x + v.vx * dt));
    v.y = Math.max(60, Math.min(WORLD.h - 60, v.y + v.vy * dt));
    G.player.x = v.x; G.player.y = v.y;
  } else if (G.moving) {
    const speed = (k.shift ? 300 : 185);
    G.player.x = Math.max(40, Math.min(WORLD.w - 40, G.player.x + wx / len * speed * dt));
    G.player.y = Math.max(40, Math.min(WORLD.h - 40, G.player.y + wy / len * speed * dt));
  }
  for (const c of COLLECTIBLES) if (!c.taken && Math.hypot(G.player.x - c.x, G.player.y - c.y) < 46) {
    c.taken = true; G.parcels++; G.score += 25; toast(`Gift parcel ${G.parcels} / 24 collected`); beep(1046, .15); refreshHud();
  }
  const gate = TRIAL_GATES[G.trialGate % TRIAL_GATES.length];
  if (Math.hypot(G.player.x - gate.x, G.player.y - gate.y) < 90) {
    if (G.trialGate > 0 && G.trialGate % TRIAL_GATES.length === 0)
      toast(`Ice time trial lap: ${((G.time - G.trialStart)).toFixed(1)}s — 8 gates, valley-wide`);
    if (G.trialGate % TRIAL_GATES.length === 0) G.trialStart = G.time;
    G.trialGate++;
  }
  const focus = G.vehicle || G.player;
  G.cam.x += (focus.x - G.cam.x) * Math.min(1, dt * 3.2);
  G.cam.y += (focus.y - G.cam.y) * Math.min(1, dt * 3.2);
  const m = G.missions[G.missionIdx];
  if (m) {
    const d = Math.hypot(G.player.x - m.x, G.player.y - m.y);
    $("objectiveDist").textContent = `${Math.round(d / 4)} m`;
    $("objectiveHint").textContent = d < 130 ? "Press F — rescue / repair now" : "Follow the amber route";
    const ang = Math.atan2((m.y - G.player.y) - (m.x - G.player.x), (m.x - G.player.x) + (m.y - G.player.y));
    $("objectiveArrow").style.transform = `rotate(${ang}rad)`;
  }
}
function frame(ts) {
  const dt = Math.min(.05, (ts - (frame.last || ts)) / 1000); frame.last = ts;
  if (!G.mapOpen) update(dt);
  drawScene(vctx);
  drawMapInto($("minimap").getContext("2d"), 230, 168, false);
  if (G.mapOpen) drawMapInto($("bigmap").getContext("2d"), 1040, 600, true);
  requestAnimationFrame(frame);
}
addEventListener("keydown", e => {
  const key = e.key.toLowerCase(); G.keys[key] = true;
  if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(key)) e.preventDefault();
  if (key === "e") toggleVehicle();
  if (key === "f") completeMission();
  if (key === "g") garageUpgrade();
  if (key === "m") { G.mapOpen = !G.mapOpen; $("mapOverlay").classList.toggle("hidden", !G.mapOpen); }
  if (key === "r") { localStorage.removeItem(SAVE_KEY); location.reload(); }
});
addEventListener("keyup", e => { G.keys[e.key.toLowerCase()] = false; });
addEventListener("wheel", e => { G.zoom = Math.max(.62, Math.min(1.5, G.zoom - Math.sign(e.deltaY) * .08)); }, { passive: true });
function applyCapturePreset() {
  const q = new URLSearchParams(location.search).get("capture");
  if (!q) { loadGame(); return; }
  const presets = {
    market: { px: 980, py: 1040, cam: [1150, 900], storm: 2, mission: 0, vehicle: null,
      power: { market: false, harbor: false, castle: true, station: true, pine: false } },
    harbor: { px: 1980, py: 1260, cam: [2100, 1340], storm: 4, mission: 12, vehicle: "utility",
      power: { market: true, harbor: false, castle: true, station: true, pine: false } },
    castle: { px: 760, py: 560, cam: [660, 430], storm: 3, mission: 20, vehicle: "suv",
      power: { market: true, harbor: true, castle: true, station: true, pine: false }, banner: true },
    map: { px: 1240, py: 800, cam: [1240, 800], storm: 3, mission: 8, vehicle: null, map: true,
      power: { market: true, harbor: false, castle: true, station: true, pine: true } },
  };
  const p = presets[q]; if (!p) { loadGame(); return; }
  G.player.x = p.px; G.player.y = p.py; G.cam.x = p.cam[0]; G.cam.y = p.cam[1];
  G.storm = p.storm; G.missionIdx = p.mission; G.power = p.power; G.score = 1450; G.parcels = 9; G.upgrades = 2;
  if (p.vehicle) { G.vehicle = VEHICLES.find(v => v.id === p.vehicle);
    G.vehicle.x = p.px; G.vehicle.y = p.py; G.player.x = p.px; G.player.y = p.py; }
  if (p.banner) showBanner("DISTRICT RESTORED ⚡", "Castle Heights lights are back on — 4 of 5 districts lit");
  if (p.map) { G.mapOpen = true; $("mapOverlay").classList.remove("hidden"); }
  $("radioText").textContent = "“" + RADIO_LINES[q === "harbor" ? 2 : q === "castle" ? 3 : 0] + "”";
}
applyCapturePreset();
refreshHud();
requestAnimationFrame(frame);
