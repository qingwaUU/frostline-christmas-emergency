// FROSTLINE game loop: walk or drive the valley, follow Ingrid's dispatch,
// complete 36 rescue tasks, relight five districts, outlast the storm.
"use strict";
const SAVE_KEY = "frostline-save-v1";
const G = {
  time: 0, zoom: 1, storm: 2, missionIdx: 0, missions: buildMissions(),
  player: { x: 1080, y: 940, vx: 0, vy: 0 }, vehicle: null, moving: false,
  cam: { x: 1150, y: 900 }, power: { market: false, harbor: false, castle: true, station: true, pine: false },
  score: 0, parcels: 0, upgrades: 0, keys: {}, mapOpen: false, radioIdx: 0, trialGate: 0, trialStart: 0,
  crewCd: [0, 0, 0], crewFx: [], boostUntil: 0, trialBest: 0,
  combo: 1, comboUntil: 0, greeted: 0, winchCd: 0, winchUntil: 0,
  avalancheIn: 38, avalancheIdx: 0, avalancheFx: 0, shake: 0,
};
// Chain good deeds (task, parcel, gate, greeting, winch) inside the
// combo window and every score payout multiplies up to ×5.
function bumpCombo() {
  G.combo = G.time < G.comboUntil ? Math.min(5, G.combo + 1) : 1;
  G.comboUntil = G.time + COMBO_WINDOW;
  if (G.combo > 1) toast(`🔥 COMBO ×${G.combo} — next good deed pays ×${G.combo}`);
}
function award(points) { const paid = points * G.combo; G.score += paid; return paid; }
// Eagle-7 winch: press H near the objective (or any villager) and the
// helicopter lowers its cable and lifts a survivor clear of the drifts.
function callWinch() {
  if (G.winchCd > 0) { toast(`Eagle-7 winch recharging — ${Math.ceil(G.winchCd)}s`); return; }
  const m = G.missions[G.missionIdx];
  const nearTask = m && Math.hypot(G.player.x - m.x, G.player.y - m.y) < 340;
  const nearFolk = VILLAGERS.some(v => Math.hypot(G.player.x - v.x, G.player.y - v.y) < 260);
  if (!nearTask && !nearFolk) { toast("Eagle-7: get closer to the objective or a villager for a winch lift"); return; }
  G.winchCd = 30; G.winchUntil = G.time + 4;
  bumpCombo();
  const paid = award(120);
  G.crewFx.push({ x: G.player.x, y: G.player.y, ttl: 1.6, max: 1.6, color: "#7fe0a8",
    text: `🚁 EAGLE-7 WINCH RESCUE +${paid}` });
  toast(`🚁 Eagle-7 winch rescue +${paid} — survivor lifted clear`);
  beep(659, .2); setTimeout(() => beep(988, .3), 160);
  saveGame(); refreshHud();
}
const CREW = [
  { name: "Plow Crew", cd: 18, color: "#ffb347", text: "⛏ PLOW CREW — route cleared, speed boost!" },
  { name: "Medic Team", cd: 24, color: "#ff7b6b", text: "✚ MEDIC TEAM — survivors stabilised +150" },
  { name: "Power Crew", cd: 35, color: "#7fd4ff", text: "⚡ POWER CREW — district relit!" },
];
function useCrew(i) {
  if (G.crewCd[i] > 0) { toast(`${CREW[i].name} recharging — ${Math.ceil(G.crewCd[i])}s`); return; }
  G.crewCd[i] = CREW[i].cd;
  G.crewFx.push({ x: G.player.x, y: G.player.y, ttl: 1.6, max: 1.6, color: CREW[i].color, text: CREW[i].text });
  if (i === 0) { G.boostUntil = G.time + 8; G.score += 40; }
  if (i === 1) { G.score += 150; const m = G.missions[G.missionIdx];
    if (m && Math.hypot(G.player.x - m.x, G.player.y - m.y) < 420) G.score += 100; }
  if (i === 2) { const dark = DISTRICTS.find(d => !G.power[d.id]);
    if (dark) { G.power[dark.id] = true; showBanner("DISTRICT RESTORED ⚡", `${dark.name} relit by the Power Crew`); }
    else G.score += 200; }
  toast(CREW[i].text); beep(740 + i * 160, .22); saveGame(); refreshHud();
}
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
  CREW.forEach((c, i) => { const el = $("crew" + (i + 1)); if (!el) return;
    el.classList.toggle("cooling", G.crewCd[i] > 0);
    el.querySelector("i").style.width = `${100 - (G.crewCd[i] / c.cd) * 100}%`;
    el.querySelector("span").textContent = G.crewCd[i] > 0
      ? `${["⛏ Plow Crew","✚ Medic Team","⚡ Power Crew"][i]} ${Math.ceil(G.crewCd[i])}s`
      : ["⛏ Plow Crew","✚ Medic Team","⚡ Power Crew"][i] + " READY"; });
  const gateN = (G.trialGate % TRIAL_GATES.length) + 1;
  $("trialLabel").textContent = `⏱ gate ${gateN}/8` + (G.trialBest ? ` · best ${G.trialBest.toFixed(1)}s` : "");
  const comboLeft = Math.max(0, G.comboUntil - G.time);
  $("comboLabel").textContent = G.combo > 1 && comboLeft > 0
    ? `🔥 COMBO ×${G.combo} · ${Math.min(20, comboLeft).toFixed(0)}s to chain`
    : "🔥 COMBO ×1 — chain good deeds";
  $("villagerLabel").textContent = `👥 48 villagers · ${G.greeted} greeted`;
  const av = AVALANCHE_SPOTS[G.avalancheIdx % AVALANCHE_SPOTS.length];
  $("avalancheLabel").textContent = G.avalancheFx > 0
    ? `⛔ AVALANCHE — ${av.name} buried!`
    : `⛔ avalanche ${Math.ceil(G.avalancheIn)}s`;
  $("trialText").textContent = G.trialGate > 0
    ? `Ice time trial running: ${Math.max(0, G.time - G.trialStart).toFixed(1)}s — chase gate ${gateN} (green beam)`
    : "Ice time trial: drive/walk through the green gate to start the clock";
}
function completeMission() {
  const m = G.missions[G.missionIdx]; if (!m) return;
  const d = Math.hypot(G.player.x - m.x, G.player.y - m.y);
  if (d > 130) { toast(`Too far — follow the amber route (${Math.round(d / 4)} m)`); return; }
  bumpCombo();
  const paidTask = award(m.reward * G.storm);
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
  toast(`Task complete +${paidTask} (combo ×${G.combo}) · ${Math.min(G.missionIdx + 1, 36)} / 36`);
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
function updateLivingValley(dt) {
  // villagers walk the roads with lanterns, turning at each junction
  for (const v of VILLAGERS) {
    const road = ROADS[v.road];
    v.t += v.dir * v.speed * dt;
    if (v.t > 1 || v.t < 0) {
      v.seg += v.dir;
      if (v.seg >= road.length - 1) { v.seg = road.length - 2; v.dir = -1; }
      if (v.seg < 0) { v.seg = 0; v.dir = 1; }
      v.t = Math.max(0, Math.min(1, v.t));
    }
    const a = road[v.seg], b = road[v.seg + 1];
    v.x = a[0] + (b[0] - a[0]) * v.t + Math.sin(v.phase + G.time) * 14;
    v.y = a[1] + (b[1] - a[1]) * v.t + Math.cos(v.phase) * 10;
    if (G.time - v.greeted > 45 && Math.hypot(G.player.x - v.x, G.player.y - v.y) < 78) {
      v.greeted = G.time; G.greeted++;
      bumpCombo(); const paid = award(30);
      toast(`👋 ${v.name}: “Thank you, captain!” +${paid} · ${G.greeted} villagers greeted`);
      beep(1174, .12); refreshHud();
    }
  }
  // avalanche watch: countdown, slide, shake, rotate to the next pass
  G.winchCd = Math.max(0, G.winchCd - dt);
  G.shake = Math.max(0, G.shake - dt * 2.2);
  if (G.avalancheFx > 0) {
    G.avalancheFx -= dt;
    if (G.avalancheFx <= 0) { G.avalancheIdx++; G.avalancheIn = 42; refreshHud(); }
  } else {
    G.avalancheIn -= dt;
    if (G.avalancheIn <= 0) {
      const spot = AVALANCHE_SPOTS[G.avalancheIdx % AVALANCHE_SPOTS.length];
      G.avalancheFx = 6; G.shake = 1;
      showBanner("⛔ AVALANCHE", `${spot.name} is buried — Ingrid reroutes you around it`);
      $("radioText").textContent = `“Slide at ${spot.name}, captain. Eagle-7 confirms: route around, do not dig.”`;
      beep(196, .5); refreshHud();
    }
  }
  if (G.combo > 1 && G.time >= G.comboUntil) { G.combo = 1; refreshHud(); }
}
function update(dt) {
  G.time += dt;
  updateLivingValley(dt);
  let hudDirty = Math.floor(G.time * 2) !== Math.floor((G.time - dt) * 2);
  G.crewCd = G.crewCd.map(v => { const n = Math.max(0, v - dt); if (Math.ceil(n) !== Math.ceil(v)) hudDirty = true; return n; });
  G.crewFx = G.crewFx.filter(fx => (fx.ttl -= dt) > 0);
  if (hudDirty || G.trialGate > 0) refreshHud();
  const k = G.keys;
  let ix = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0);
  let iy = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0);
  // screen axes -> world axes for the isometric view
  const wx = ix + iy, wy = iy - ix;
  const len = Math.hypot(wx, wy) || 1;
  G.moving = !!(ix || iy);
  if (G.vehicle) {
    const v = G.vehicle, top = v.speed * (1 + G.upgrades * .12) * (G.time < G.boostUntil ? 1.45 : 1);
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
    const speed = (k.shift ? 300 : 185) * (G.time < G.boostUntil ? 1.5 : 1);
    G.player.x = Math.max(40, Math.min(WORLD.w - 40, G.player.x + wx / len * speed * dt));
    G.player.y = Math.max(40, Math.min(WORLD.h - 40, G.player.y + wy / len * speed * dt));
  }
  for (const c of COLLECTIBLES) if (!c.taken && Math.hypot(G.player.x - c.x, G.player.y - c.y) < 46) {
    c.taken = true; G.parcels++; bumpCombo(); const paidParcel = award(25);
    toast(`Gift parcel ${G.parcels} / 24 collected +${paidParcel}`); beep(1046, .15); refreshHud();
  }
  const gate = TRIAL_GATES[G.trialGate % TRIAL_GATES.length];
  if (Math.hypot(G.player.x - gate.x, G.player.y - gate.y) < 95) {
    if (G.trialGate > 0 && G.trialGate % TRIAL_GATES.length === 0) {
      const lap = G.time - G.trialStart;
      if (!G.trialBest || lap < G.trialBest) G.trialBest = lap;
      G.score += 300; toast(`⏱ Ice time trial lap ${lap.toFixed(1)}s — best ${G.trialBest.toFixed(1)}s +300`);
      showBanner("TIME TRIAL LAP ⏱", `${lap.toFixed(1)}s over 8 valley gates`);
    } else if (G.trialGate % TRIAL_GATES.length === 0) { G.trialStart = G.time; toast("⏱ Time trial started — gate 2 next!"); }
    else toast(`⏱ Gate ${(G.trialGate % TRIAL_GATES.length) + 1}/8 — ${(G.time - G.trialStart).toFixed(1)}s`);
    G.trialGate++; refreshHud();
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
  if (key === "1" || key === "2" || key === "3") useCrew(Number(key) - 1);
  if (key === "e") toggleVehicle();
  if (key === "f") completeMission();
  if (key === "h") callWinch();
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
    market: { px: 1035, py: 985, cam: [1180, 880], zoom: 1.45, storm: 2, mission: 0, vehicle: null, park: [["suv", 1010, 1110], ["ambulance", 680, 1320], ["plow", 620, 1420], ["sled", 1520, 640]], trialGate: 0,
      power: { market: true, harbor: false, castle: true, station: true, pine: false } },
    harbor: { px: 1930, py: 1230, cam: [2030, 1310], zoom: 1.28, storm: 4, mission: 11, vehicle: "utility", trialGate: 2,
      power: { market: true, harbor: false, castle: true, station: true, pine: false } },
    castle: { px: 730, py: 540, cam: [680, 470], zoom: 1.15, storm: 3, mission: 17, vehicle: "suv", trialGate: 6,
      power: { market: true, harbor: true, castle: true, station: true, pine: false }, banner: true },
    map: { px: 1035, py: 985, cam: [1120, 905], zoom: 1.2, storm: 3, mission: 0, vehicle: null, map: true, trialGate: 1,
      power: { market: true, harbor: false, castle: true, station: true, pine: true } },
  };
  const p = presets[q]; if (!p) { loadGame(); return; }
  G.player.x = p.px; G.player.y = p.py; G.cam.x = p.cam[0]; G.cam.y = p.cam[1]; G.zoom = p.zoom || 1;
  G.storm = p.storm; G.missionIdx = p.mission; G.power = p.power; G.score = 1450; G.parcels = 9; G.upgrades = 2;
  G.trialGate = p.trialGate || 0; G.trialStart = -42; G.trialBest = 96.4; G.crewCd = [0, 9, 0];
  G.combo = 3; G.comboUntil = 14; G.greeted = 17; G.avalancheIn = 24;
  G.winchUntil = 9999; // Eagle-7 cable down in every capture
  // gather a lantern procession of villagers near the camera for the shot
  VILLAGERS.forEach((v, i) => { if (i < 9) {
    v.x = p.px + Math.cos(i * 2.4) * (150 + i * 26);
    v.y = p.py + Math.sin(i * 2.4) * (95 + i * 17);
  }});
  if (p.park) for (const [id, x, y] of p.park) { const v = VEHICLES.find(v2 => v2.id === id); v.x = x; v.y = y; }
  G.crewFx.push({ x: p.px, y: p.py, ttl: 1.45, max: 1.6, color: "#ffb347", text: "⛏ PLOW CREW READY" });
  if (p.vehicle) { G.vehicle = VEHICLES.find(v => v.id === p.vehicle);
    G.vehicle.x = p.px; G.vehicle.y = p.py; G.player.x = p.px; G.player.y = p.py; }
  if (p.banner) showBanner("DISTRICT RESTORED ⚡", "Castle Heights lights are back on — 4 of 5 districts lit");
  if (p.map) { G.mapOpen = true; $("mapOverlay").classList.remove("hidden"); }
  $("radioText").textContent = "“" + RADIO_LINES[q === "harbor" ? 2 : q === "castle" ? 3 : 0] + "”";
}
applyCapturePreset();
refreshHud();
requestAnimationFrame(frame);
