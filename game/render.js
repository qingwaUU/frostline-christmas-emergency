// FROSTLINE renderer: isometric blue-hour valley on a 2D canvas.
// Painter-sorted extruded houses, warm windows per powered district,
// lighthouse beam, Eagle-7 spotlight, snowfall and the amber route.
"use strict";
function seeded(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const rng = seeded(20261224);
const HOUSES = [], TREES = [], LAMPS = [], STALLS = [];
for (const d of DISTRICTS) {
  for (let i = 0; i < 26; i++) {
    const a = rng() * Math.PI * 2, r = 60 + rng() * (d.r - 70);
    HOUSES.push({ x: d.x + Math.cos(a) * r, y: d.y + Math.sin(a) * r * .74, district: d.id,
      w: 44 + rng() * 34, h: 34 + rng() * 30, z: 34 + rng() * 46,
      wall: ["#8a5a44","#a9714b","#7d6a8a","#5f7d8c","#96604a"][i % 5],
      roof: ["#5b2d3a","#37455e","#6e3b2e","#2e4a5e"][i % 4], seed: rng() });
  }
}
for (let i = 0; i < 340; i++) TREES.push({ x: rng() * WORLD.w, y: rng() * WORLD.h, s: .7 + rng() * .9 });
for (const road of ROADS) for (let i = 0; i < road.length - 1; i++)
  for (let t = .12; t < 1; t += .24)
    LAMPS.push({ x: road[i][0] + (road[i+1][0] - road[i][0]) * t + 26, y: road[i][1] + (road[i+1][1] - road[i][1]) * t + 18 });
for (let i = 0; i < 14; i++) STALLS.push({ x: 1130 + (i % 7) * 42, y: 740 + Math.floor(i / 7) * 92, c: ["#c0392b","#1e8449","#b7950b","#6c3483"][i % 4] });

function project(x, y, z) {
  const s = G.zoom;
  return [640 + ((x - y) - (G.cam.x - G.cam.y)) * .62 * s,
          392 + ((x + y) - (G.cam.x + G.cam.y)) * .31 * s - (z || 0) * s];
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function box(ctx, x, y, w, h, z, wallL, wallR, roof) {
  const a = project(x - w/2, y - h/2, 0), b = project(x + w/2, y - h/2, 0);
  const c = project(x + w/2, y + h/2, 0), d = project(x - w/2, y + h/2, 0);
  const a2 = project(x - w/2, y - h/2, z), b2 = project(x + w/2, y - h/2, z);
  const c2 = project(x + w/2, y + h/2, z), d2 = project(x - w/2, y + h/2, z);
  poly(ctx, [d, c, c2, d2], wallL); poly(ctx, [b, c, c2, b2], wallR);
  const peak = project(x, y, z + w * .34);
  poly(ctx, [a2, b2, peak], roof); poly(ctx, [b2, c2, peak], shade(roof, -18));
  poly(ctx, [c2, d2, peak], shade(roof, 10)); poly(ctx, [d2, a2, peak], shade(roof, -8));
  // snow cap
  poly(ctx, [lerp2(a2, peak, .55), lerp2(b2, peak, .55), peak], "rgba(240,248,255,.9)");
  return { d, c, c2, d2, b, b2 };
}
function lerp2(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
function windows(ctx, face, lit, seed) {
  for (let i = 0; i < 6; i++) {
    const u = .16 + (i % 3) * .3, v = .22 + Math.floor(i / 3) * .42;
    const top = lerp2(face.d2, face.c2, u), bot = lerp2(face.d, face.c, u);
    const p = lerp2(bot, top, v);
    ctx.fillStyle = lit ? (seed + i * .17 > .25 ? "#ffd98a" : "#c9def2") : "#16283d";
    ctx.fillRect(p[0] - 3.2, p[1] - 4.5, 6.4, 9);
  }
}
function drawBackdrop(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  const dark = G.storm * .05;
  sky.addColorStop(0, `rgb(${16-dark*40},${34-dark*30},${66-dark*30})`);
  sky.addColorStop(.55, "#33517a"); sky.addColorStop(1, "#7d9cc0");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
  // aurora borealis: three breathing ribbons over the whole valley
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = -40; x <= 1320; x += 40) {
      const y = 58 + band * 34 + Math.sin(x * .006 + G.time * .45 + band * 1.7) * 30
        + Math.sin(x * .017 - G.time * .3) * 10;
      x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    for (let x = 1320; x >= -40; x -= 40) {
      const y = 118 + band * 34 + Math.sin(x * .006 + G.time * .45 + band * 1.7) * 30;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const ag = ctx.createLinearGradient(0, 30, 0, 190);
    ag.addColorStop(0, ["rgba(80,255,170,.34)","rgba(90,220,255,.24)","rgba(190,140,255,.18)"][band]);
    ag.addColorStop(1, "rgba(80,255,170,0)");
    ctx.fillStyle = ag; ctx.fill();
  }
  ctx.fillStyle = "#f6ecd2"; ctx.beginPath(); ctx.arc(1120, 86, 30, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(246,236,210,.25)"; ctx.beginPath(); ctx.arc(1120, 86, 52, 0, 7); ctx.fill();
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath(); ctx.moveTo(0, 720);
    for (let x = 0; x <= 1280; x += 80) {
      const peak = 150 + layer * 95 + Math.abs(Math.sin(x * .011 + layer * 2.4)) * 150;
      ctx.lineTo(x, 470 - peak + layer * 60);
    }
    ctx.lineTo(1280, 720); ctx.closePath();
    ctx.fillStyle = ["#46648c", "#39597f", "#2d4a6e"][layer]; ctx.fill();
    ctx.fillStyle = "rgba(235,244,255,.5)";
    for (let x = 40; x < 1280; x += 160) {
      const peak = 150 + layer * 95 + Math.abs(Math.sin(x * .011 + layer * 2.4)) * 150;
      ctx.beginPath(); ctx.moveTo(x - 22, 470 - peak + layer * 60 + 26);
      ctx.lineTo(x, 470 - peak + layer * 60); ctx.lineTo(x + 22, 470 - peak + layer * 60 + 26); ctx.fill();
    }
  }
}
function drawAurora(ctx) {
  // bright ribbons drawn over the mountain silhouettes so the aurora
  // reads in the first frame, not just in the sky gradient
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = -40; x <= 1320; x += 32) {
      const y = 34 + band * 30 + Math.sin(x * .006 + G.time * .45 + band * 1.7) * 26
        + Math.sin(x * .017 - G.time * .3) * 9;
      x === -40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    for (let x = 1320; x >= -40; x -= 32) {
      const y = 104 + band * 30 + Math.sin(x * .006 + G.time * .45 + band * 1.7) * 26;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const ag = ctx.createLinearGradient(0, 10, 0, 180);
    ag.addColorStop(0, ["rgba(80,255,170,.50)","rgba(90,220,255,.36)","rgba(190,140,255,.26)"][band]);
    ag.addColorStop(1, "rgba(80,255,170,0)");
    ctx.fillStyle = ag; ctx.fill();
  }
}
function drawGround(ctx) {
  const corners = [project(-200,-200,0), project(WORLD.w+200,-200,0), project(WORLD.w+200,WORLD.h+200,0), project(-200,WORLD.h+200,0)];
  poly(ctx, corners, "#cfe0f2");
  // frozen harbor ice
  ctx.save(); ctx.beginPath();
  const hc = project(2180, 1450, 0); ctx.ellipse(hc[0], hc[1], 430 * G.zoom, 150 * G.zoom, -.42, 0, 7);
  ctx.fillStyle = "#a9cbe8"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  // district tint discs
  for (const d of DISTRICTS) {
    const p = project(d.x, d.y, 0);
    ctx.beginPath(); ctx.ellipse(p[0], p[1], d.r * .86 * G.zoom, d.r * .43 * G.zoom, 0, 0, 7);
    ctx.fillStyle = G.power[d.id] ? "rgba(255,183,71,.13)" : "rgba(30,50,80,.16)"; ctx.fill();
  }
  // roads
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach((pt, i) => { const p = project(pt[0], pt[1], 0); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
    ctx.strokeStyle = "#5d7086"; ctx.lineWidth = 30 * G.zoom; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke();
    ctx.strokeStyle = "#e8f1fa"; ctx.lineWidth = 3 * G.zoom; ctx.setLineDash([16, 14]); ctx.stroke(); ctx.setLineDash([]);
  }
}
function nearCam(x, y, r) { return Math.hypot(x - G.cam.x, y - G.cam.y) < (r || 950); }
function drawRoute(ctx) {
  const m = G.missions[G.missionIdx]; if (!m) return;
  const from = project(G.player.x, G.player.y, 2), to = project(m.x, m.y, 2);
  const mid = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - 40];
  const path = () => { ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.quadraticCurveTo(mid[0], mid[1], to[0], to[1]); };
  ctx.lineCap = "round";
  path(); ctx.strokeStyle = "rgba(255,140,40,.38)"; ctx.lineWidth = 26; ctx.stroke();
  path(); ctx.strokeStyle = "rgba(255,179,71,.85)"; ctx.lineWidth = 13; ctx.stroke();
  path(); ctx.strokeStyle = "#fff3d6"; ctx.lineWidth = 5; ctx.setLineDash([20, 16]);
  ctx.lineDashOffset = -G.time * 70; ctx.stroke(); ctx.setLineDash([]);
  // chevrons marching toward the objective along the band
  for (let i = 1; i <= 7; i++) {
    const t = ((i / 8) + (G.time * .12) % .125) % 1;
    const qx = (1-t)*(1-t)*from[0] + 2*(1-t)*t*mid[0] + t*t*to[0];
    const qy = (1-t)*(1-t)*from[1] + 2*(1-t)*t*mid[1] + t*t*to[1];
    const dx = 2*(1-t)*(mid[0]-from[0]) + 2*t*(to[0]-mid[0]);
    const dy = 2*(1-t)*(mid[1]-from[1]) + 2*t*(to[1]-mid[1]);
    const a = Math.atan2(dy, dx);
    ctx.save(); ctx.translate(qx, qy); ctx.rotate(a);
    ctx.fillStyle = "#ff8c42"; ctx.beginPath();
    ctx.moveTo(13, 0); ctx.lineTo(-9, -11); ctx.lineTo(-4, 0); ctx.lineTo(-9, 11); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const pulse = 16 + Math.sin(G.time * 4) * 5;
  ctx.beginPath(); ctx.ellipse(to[0], to[1], pulse, pulse * .45, 0, 0, 7);
  ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#ffb347"; ctx.beginPath();
  ctx.moveTo(to[0], to[1] - 64); ctx.lineTo(to[0] - 13, to[1] - 92); ctx.lineTo(to[0] + 13, to[1] - 92); ctx.fill();
  label(ctx, m.title.split("—")[1].trim().toUpperCase(), to[0], to[1] - 102, "#ffd98a");
}
function label(ctx, text, x, y, color) {
  ctx.font = "bold 15px Trebuchet MS"; ctx.textAlign = "center";
  ctx.fillStyle = "rgba(5,16,30,.72)"; const w = ctx.measureText(text).width + 18;
  ctx.beginPath(); ctx.roundRect(x - w/2, y - 15, w, 24, 8); ctx.fill();
  ctx.fillStyle = color || "#fff"; ctx.fillText(text, x, y + 2);
}
function drawTree(ctx, t) {
  const p = project(t.x, t.y, 0), s = t.s * G.zoom;
  ctx.fillStyle = "#4a3527"; ctx.fillRect(p[0] - 2.5*s, p[1] - 12*s, 5*s, 12*s);
  for (let i = 0; i < 3; i++) {
    const w = (30 - i * 7) * s, y = p[1] - (10 + i * 20) * s;
    poly(ctx, [[p[0]-w/2,y],[p[0]+w/2,y],[p[0],y-30*s]], i ? "#1f5c46" : "#174a39");
    poly(ctx, [[p[0]-w/4,y-16*s],[p[0]+w/4,y-16*s],[p[0],y-30*s]], "rgba(240,248,255,.85)");
  }
}
function drawVehicle(ctx, v) {
  const p = project(v.x, v.y, 0), s = G.zoom, hero = (G.vehicle === v) || nearCam(v.x, v.y, 330);
  // headlight cone + snow spray: motion and direction read at a glance
  const grad = ctx.createLinearGradient(p[0], p[1] - 20*s, p[0] + 230*s, p[1] + 46*s);
  grad.addColorStop(0, "rgba(255,233,168,.55)"); grad.addColorStop(1, "rgba(255,233,168,0)");
  poly(ctx, [[p[0]+34*s,p[1]-26*s],[p[0]+250*s,p[1]+6*s],[p[0]+250*s,p[1]+86*s],[p[0]+34*s,p[1]-2*s]], grad);
  ctx.fillStyle = "rgba(240,248,255,.75)";
  for (let i = 0; i < 9; i++) { ctx.beginPath();
    ctx.arc(p[0] - (46 + i * 13)*s, p[1] + 8*s + Math.sin(G.time * 9 + i) * 5*s, (5 - i * .35)*s, 0, 7); ctx.fill(); }
  ctx.fillStyle = "rgba(20,40,70,.4)"; ctx.beginPath(); ctx.ellipse(p[0], p[1] + 6, 68*s, 21*s, 0, 0, 7); ctx.fill();
  const face = box(ctx, v.x, v.y, 116, 60, 30, shade(v.color, -26), v.color, shade(v.color, 16));
  ctx.fillStyle = v.stripe; ctx.fillRect(face.d[0] + 6, face.d[1] - 20*s, (face.c[0]-face.d[0]) - 12, 10*s);
  box(ctx, v.x - 10, v.y, 56, 50, 52, "#16283d", "#33506e", shade(v.color, 8));
  ctx.fillStyle = "#111"; // wheels
  for (const dx of [-38, 34]) { ctx.beginPath(); ctx.arc(p[0] + dx*s, p[1] + 2*s, 13*s, 0, 7); ctx.fill();
    ctx.fillStyle = "#c9def2"; ctx.beginPath(); ctx.arc(p[0] + dx*s, p[1] + 2*s, 5.5*s, 0, 7); ctx.fill(); ctx.fillStyle = "#111"; }
  ctx.fillStyle = "#ffe9a8";
  for (const dy of [-18, -4]) { ctx.beginPath(); ctx.arc(face.c[0] - 4, face.c[1] + dy*s, 7*s, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#ff4757"; ctx.beginPath(); ctx.arc(p[0] - 6*s, p[1] - 74*s, 7*s, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,71,87,.3)"; ctx.beginPath(); ctx.arc(p[0] - 6*s, p[1] - 74*s, 17*s, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = `bold ${14*s}px Trebuchet MS`; ctx.textAlign = "center";
  ctx.fillText(v.id === "ambulance" ? "+" : "RESCUE", p[0] + 18*s, p[1] - 24*s);
  if (hero) label(ctx, v.name.toUpperCase(), p[0], p[1] - 104*s, "#ffd98a");
}
function drawPlayer(ctx) {
  const p = project(G.player.x, G.player.y, 0), s = G.zoom;
  if (G.vehicle) { // captain visible in the cab, not vanished
    ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.roundRect(p[0] - 20*s, p[1] - 82*s, 24*s, 28*s, 8*s); ctx.fill();
    ctx.fillStyle = "#f2c49b"; ctx.beginPath(); ctx.arc(p[0] - 8*s, p[1] - 92*s, 11*s, 0, 7); ctx.fill();
    ctx.fillStyle = "#27435f"; ctx.beginPath(); ctx.arc(p[0] - 8*s, p[1] - 96*s, 12*s, Math.PI, 0); ctx.fill();
    return;
  }
  const bob = G.moving ? Math.abs(Math.sin(G.time * 11)) * 7 : Math.sin(G.time * 2.2) * 2;
  const swing = G.moving ? Math.sin(G.time * 11) * 13 : 0;
  // lantern glow + amber ground ring so the hero pops from the snow
  ctx.fillStyle = "rgba(255,217,138,.32)"; ctx.beginPath(); ctx.arc(p[0] + 34*s, p[1] - 66*s, 46*s, 0, 7); ctx.fill();
  ctx.strokeStyle = "#ffb347"; ctx.lineWidth = 5*s; ctx.beginPath();
  ctx.ellipse(p[0], p[1] + 5*s, 38*s, 13*s, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = "rgba(20,40,70,.45)"; ctx.beginPath(); ctx.ellipse(p[0], p[1] + 5*s, 32*s, 10*s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#16283d"; // legs mid-stride
  ctx.save(); ctx.translate(p[0] - 11*s, p[1] - 44*s); ctx.rotate(swing * .012);
  ctx.fillRect(-8*s, 0, 15*s, 46*s); ctx.restore();
  ctx.save(); ctx.translate(p[0] + 11*s, p[1] - 44*s); ctx.rotate(-swing * .012);
  ctx.fillRect(-7*s, 0, 15*s, 46*s); ctx.restore();
  ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.roundRect(p[0] - 27*s, p[1] - 112*s - bob, 54*s, 72*s, 15*s); ctx.fill();
  ctx.fillStyle = "#ffd98a"; ctx.fillRect(p[0] - 27*s, p[1] - 76*s - bob, 54*s, 10*s);
  ctx.fillStyle = "#fff"; ctx.font = `bold ${17*s}px Trebuchet MS`; ctx.textAlign = "center";
  ctx.fillText("✚", p[0], p[1] - 88*s - bob);
  ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 13*s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(p[0] - 24*s, p[1] - 100*s - bob); ctx.lineTo(p[0] - 42*s, p[1] - 58*s + swing*.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p[0] + 24*s, p[1] - 100*s - bob); ctx.lineTo(p[0] + 38*s, p[1] - 66*s - bob); ctx.stroke();
  ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(p[0] + 40*s, p[1] - 60*s - bob, 11*s, 0, 7); ctx.fill();
  ctx.fillStyle = "#f2c49b"; ctx.beginPath(); ctx.arc(p[0], p[1] - 132*s - bob, 22*s, 0, 7); ctx.fill();
  ctx.fillStyle = "#27435f"; ctx.beginPath(); ctx.arc(p[0], p[1] - 140*s - bob, 23*s, Math.PI, 0); ctx.fill();
  ctx.fillRect(p[0] - 25*s, p[1] - 142*s - bob, 50*s, 8*s);
  ctx.fillStyle = "#ffd98a"; ctx.beginPath(); ctx.arc(p[0], p[1] - 158*s - bob, 7*s, 0, 7); ctx.fill();
  label(ctx, "★ RESCUE CAPTAIN", p[0], p[1] - 182*s, "#ffffff");
}
function drawLandmark(ctx, lm) {
  const p = project(lm.x, lm.y, 0), s = G.zoom;
  if (lm.kind === "castle") {
    box(ctx, lm.x, lm.y, 150, 110, 96, "#6b7186", "#828aa0", "#37455e");
    for (const [dx, dy] of [[-78,-52],[78,-52],[-78,52],[78,52]]) {
      box(ctx, lm.x + dx, lm.y + dy, 44, 44, 150, "#5d6478", "#767e94", "#8a2f3d");
      const t = project(lm.x + dx, lm.y + dy, 196);
      ctx.fillStyle = "#ffd98a"; ctx.fillRect(t[0] - 3, t[1] - 26*s, 3, 26*s);
      poly(ctx, [[t[0],t[1]-26*s],[t[0]+24*s,t[1]-19*s],[t[0],t[1]-12*s]], "#e63946");
    }
    windows(ctx, { d: project(lm.x-70, lm.y+55, 0), c: project(lm.x+70, lm.y+55, 0),
      d2: project(lm.x-70, lm.y+55, 96), c2: project(lm.x+70, lm.y+55, 96) }, G.power.castle, .4);
  } else if (lm.kind === "lighthouse") {
    const face = box(ctx, lm.x, lm.y, 48, 48, 176, "#d8dee8", "#f4f7fa", "#27435f");
    ctx.fillStyle = "#e63946";
    for (const v of [.18, .45, .72]) {
      const a = lerp2(face.d, face.d2, v), b = lerp2(face.c, face.c2, v);
      poly(ctx, [a, b, lerp2(b, face.c2, .16), lerp2(a, face.d2, .16)], "#e63946");
    }
    const top = project(lm.x, lm.y, 196);
    const ang = G.time * .5;
    const grad = ctx.createLinearGradient(top[0], top[1], top[0] + Math.cos(ang) * 520, top[1] + Math.sin(ang) * 120);
    grad.addColorStop(0, "rgba(255,233,168,.55)"); grad.addColorStop(1, "rgba(255,233,168,0)");
    poly(ctx, [[top[0],top[1]],[top[0]+Math.cos(ang)*520, top[1]+Math.sin(ang)*120-46],[top[0]+Math.cos(ang)*520, top[1]+Math.sin(ang)*120+46]], grad);
    ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(top[0], top[1], 13*s, 0, 7); ctx.fill();
  } else if (lm.kind === "market") {
    const tree = project(lm.x, lm.y - 60, 0);
    for (let i = 0; i < 4; i++) poly(ctx, [[tree[0]-(86-i*17)*s, tree[1]-i*44*s],[tree[0]+(86-i*17)*s, tree[1]-i*44*s],[tree[0], tree[1]-(86+i*44)*s]], "#1e6b4a");
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4, r = 20 + (i % 5) * 13;
      ctx.fillStyle = ["#ffd98a","#ff6b6b","#7fd4ff","#ffb347"][i % 4];
      ctx.beginPath(); ctx.arc(tree[0] + Math.cos(a)*r*s, tree[1] - (30 + i*6)*s, 4*s, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#ffe9a8"; ctx.font = `${34*s}px Trebuchet MS`; ctx.textAlign = "center";
    ctx.fillText("★", tree[0], tree[1] - 238*s);
  } else if (lm.kind === "chapel" || lm.kind === "station" || lm.kind === "garage") {
    const face = box(ctx, lm.x, lm.y, 118, 84, 62, "#7a5c48", "#96755c", "#5b2d3a");
    windows(ctx, face, G.power[lm.kind === "chapel" ? "market" : "station"], .6);
    const t = project(lm.x, lm.y, 118);
    ctx.fillStyle = "#ffd98a"; ctx.font = `bold ${26*s}px Trebuchet MS`; ctx.textAlign = "center";
    ctx.fillText(lm.kind === "chapel" ? "✚" : lm.kind === "garage" ? "⚙" : "+", t[0], t[1]);
  } else if (lm.kind === "bridge") {
    for (let i = 0; i < 7; i++) {
      const p2 = project(lm.x - 120 + i * 40, lm.y + (i - 3) * 12, 0);
      ctx.fillStyle = "#6e4a2f"; ctx.fillRect(p2[0] - 4, p2[1] - 44*s, 8, 44*s);
      ctx.fillStyle = "#ffd98a"; ctx.beginPath(); ctx.arc(p2[0], p2[1] - 50*s, 6*s, 0, 7); ctx.fill();
    }
  } else if (lm.kind === "pass") {
    for (let i = 0; i < 5; i++) box(ctx, lm.x - 70 + i * 36, lm.y + (i % 2) * 26, 40, 34, 26 + (i % 3) * 14, "#dfeaf6", "#ffffff", "#cfe0f2");
  }
  if (nearCam(lm.x, lm.y, 820)) label(ctx, lm.name.toUpperCase(), p[0], p[1] - (lm.kind === "castle" ? 250 : lm.kind === "lighthouse" ? 252 : 168) * s, "#ffffff");
}
function drawBoat(ctx, boat) {
  const p = project(boat.x, boat.y, 0), s = G.zoom;
  // cracked ice ring locking the hull in place
  ctx.fillStyle = "rgba(20,40,70,.28)"; ctx.beginPath(); ctx.ellipse(p[0], p[1] + 5*s, 66*s, 18*s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2.5*s; ctx.beginPath();
  ctx.ellipse(p[0], p[1] + 4*s, 72*s, 20*s, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1.5*s;
  for (const dx of [-58, -24, 30, 62]) {
    ctx.beginPath(); ctx.moveTo(p[0] + dx*s, p[1] + 6*s);
    ctx.lineTo(p[0] + (dx + 14)*s, p[1] + 16*s); ctx.stroke();
  }
  // hull with a pointed bow, snow on the deck
  poly(ctx, [[p[0]-52*s,p[1]-24*s],[p[0]+40*s,p[1]-24*s],[p[0]+62*s,p[1]-12*s],
    [p[0]+32*s,p[1]+2*s],[p[0]-36*s,p[1]+2*s],[p[0]-54*s,p[1]-10*s]], boat.color);
  poly(ctx, [[p[0]-52*s,p[1]-24*s],[p[0]+40*s,p[1]-24*s],[p[0]+48*s,p[1]-18*s],[p[0]-46*s,p[1]-18*s]], shade(boat.color, -28));
  poly(ctx, [[p[0]-50*s,p[1]-27*s],[p[0]+38*s,p[1]-27*s],[p[0]+42*s,p[1]-23*s],[p[0]-48*s,p[1]-23*s]], "rgba(240,248,255,.92)");
  // little cabin with one warm window
  ctx.fillStyle = "#f4f7fa"; ctx.beginPath(); ctx.roundRect(p[0] - 38*s, p[1] - 48*s, 36*s, 22*s, 4*s); ctx.fill();
  poly(ctx, [[p[0]-42*s,p[1]-48*s],[p[0]+2*s,p[1]-48*s],[p[0]-6*s,p[1]-56*s],[p[0]-34*s,p[1]-56*s]], shade(boat.color, -18));
  ctx.fillStyle = "#ffd98a"; ctx.fillRect(p[0] - 28*s, p[1] - 42*s, 11*s, 10*s);
  // mast, furled sail and rigging
  ctx.strokeStyle = "#4a3527"; ctx.lineWidth = 4*s; ctx.beginPath();
  ctx.moveTo(p[0] + 16*s, p[1] - 24*s); ctx.lineTo(p[0] + 16*s, p[1] - 104*s); ctx.stroke();
  poly(ctx, [[p[0]+18*s,p[1]-100*s],[p[0]+18*s,p[1]-34*s],[p[0]+44*s,p[1]-34*s]], "rgba(240,248,255,.88)");
  ctx.strokeStyle = "rgba(34,54,78,.8)"; ctx.lineWidth = 1.5*s;
  ctx.beginPath(); ctx.moveTo(p[0] + 16*s, p[1] - 104*s); ctx.lineTo(p[0] + 58*s, p[1] - 14*s);
  ctx.moveTo(p[0] + 16*s, p[1] - 104*s); ctx.lineTo(p[0] - 50*s, p[1] - 22*s); ctx.stroke();
  // stern lantern, gently flickering against the blue hour
  const glow = .24 + Math.sin(G.time * 3 + boat.x) * .07;
  ctx.fillStyle = `rgba(255,217,138,${glow})`; ctx.beginPath();
  ctx.arc(p[0] - 50*s, p[1] - 40*s, 17*s, 0, 7); ctx.fill();
  ctx.strokeStyle = "#22364e"; ctx.lineWidth = 2.5*s; ctx.beginPath();
  ctx.moveTo(p[0] - 50*s, p[1] - 24*s); ctx.lineTo(p[0] - 50*s, p[1] - 40*s); ctx.stroke();
  ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(p[0] - 50*s, p[1] - 42*s, 5*s, 0, 7); ctx.fill();
  if (nearCam(boat.x, boat.y, 700)) label(ctx, boat.name.toUpperCase(), p[0], p[1] - 122*s, "#c9def2");
}
function drawHeli(ctx) {
  const m = G.missions[G.missionIdx]; if (!m) return;
  const hx = m.x + Math.cos(G.time * .35) * 190, hy = m.y + Math.sin(G.time * .35) * 130;
  const p = project(hx, hy, 235), target = project(m.x, m.y, 0), s = G.zoom;
  const grad = ctx.createLinearGradient(p[0], p[1], target[0], target[1]);
  grad.addColorStop(0, "rgba(255,240,190,.5)"); grad.addColorStop(1, "rgba(255,240,190,.05)");
  poly(ctx, [[p[0],p[1]],[target[0]-70,target[1]],[target[0]+70,target[1]]], grad);
  ctx.fillStyle = "#27435f"; ctx.beginPath(); ctx.ellipse(p[0], p[1], 46*s, 19*s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#e63946"; ctx.fillRect(p[0] - 46*s, p[1] - 4*s, 92*s, 8*s);
  ctx.fillStyle = "#9fd0ff"; ctx.beginPath(); ctx.ellipse(p[0] + 26*s, p[1] - 4*s, 17*s, 12*s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 4;
  const rot = Math.sin(G.time * 40) * 62 * s;
  ctx.beginPath(); ctx.moveTo(p[0] - rot, p[1] - 24*s); ctx.lineTo(p[0] + rot, p[1] - 24*s); ctx.stroke();
  if (G.time < G.winchUntil) { // winch cable + survivor on the hook
    const sway = Math.sin(G.time * 2.2) * 16 * s;
    const hookY = p[1] + 118 * s + Math.sin(G.time * 1.6) * 10 * s;
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(p[0], p[1] + 14*s); ctx.lineTo(p[0] + sway, hookY); ctx.stroke();
    ctx.fillStyle = "#e63946"; ctx.beginPath();
    ctx.roundRect(p[0] + sway - 11*s, hookY, 22*s, 34*s, 7*s); ctx.fill();
    ctx.fillStyle = "#f2c49b"; ctx.beginPath(); ctx.arc(p[0] + sway, hookY - 8*s, 9*s, 0, 7); ctx.fill();
    label(ctx, "🚁 WINCH RESCUE", p[0] + sway, hookY + 58*s, "#7fe0a8");
  }
  label(ctx, "EAGLE-7", p[0], p[1] - 44*s, "#9fd0ff");
}
function drawVillager(ctx, v) {
  const p = project(v.x, v.y, 0), s = G.zoom * .62;
  const bob = Math.abs(Math.sin(G.time * 7 + v.phase)) * 4 * s;
  ctx.fillStyle = "rgba(255,217,138,.30)"; ctx.beginPath();
  ctx.arc(p[0] + 22*s, p[1] - 44*s, 30*s, 0, 7); ctx.fill(); // lantern glow
  ctx.fillStyle = "rgba(20,40,70,.4)"; ctx.beginPath();
  ctx.ellipse(p[0], p[1] + 3*s, 20*s, 7*s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = v.coat; ctx.beginPath();
  ctx.roundRect(p[0] - 16*s, p[1] - 66*s - bob, 32*s, 58*s, 11*s); ctx.fill();
  ctx.fillStyle = "#f2c49b"; ctx.beginPath(); ctx.arc(p[0], p[1] - 80*s - bob, 14*s, 0, 7); ctx.fill();
  ctx.fillStyle = "#27435f"; ctx.beginPath(); ctx.arc(p[0], p[1] - 86*s - bob, 15*s, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = v.coat; ctx.lineWidth = 8*s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(p[0] + 13*s, p[1] - 56*s - bob);
  ctx.lineTo(p[0] + 24*s, p[1] - 42*s - bob); ctx.stroke();
  ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(p[0] + 26*s, p[1] - 40*s - bob, 7*s, 0, 7); ctx.fill();
  if (nearCam(v.x, v.y, 430)) label(ctx, "🏮 " + v.name, p[0], p[1] - 112*s, "#ffe9c9");
}
function drawAvalancheFx(ctx) {
  if (!(G.avalancheFx > 0)) return;
  const spot = AVALANCHE_SPOTS[G.avalancheIdx % AVALANCHE_SPOTS.length];
  const p = project(spot.x, spot.y, 0), s = G.zoom;
  for (let i = 0; i < 42; i++) {
    const a = i * 2.399, r = ((G.time * 90 + i * 37) % 210) * s;
    ctx.fillStyle = `rgba(240,248,255,${.75 - r / (300 * s)})`;
    ctx.beginPath(); ctx.arc(p[0] + Math.cos(a) * r, p[1] - Math.abs(Math.sin(a)) * r * .55,
      (7 + (i % 5) * 4) * s, 0, 7); ctx.fill();
  }
  label(ctx, "⛔ AVALANCHE — " + spot.name.toUpperCase(), p[0], p[1] - 150*s, "#ff9d8a");
}
function drawClosures(ctx) {
  for (const c of CLOSURES) {
    const p = project(c.x, c.y, 0), s = G.zoom;
    for (let i = 0; i < 4; i++) box(ctx, c.x - 54 + i * 36, c.y + (i % 2) * 20, 38, 32, 24 + (i % 3) * 12, "#dfeaf6", "#ffffff", "#cfe0f2");
    ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.roundRect(p[0] - 92*s, p[1] - 92*s, 184*s, 30*s, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = `bold ${15*s}px Trebuchet MS`; ctx.textAlign = "center";
    ctx.fillText("⛔ " + c.name.split("—")[0].trim().toUpperCase(), p[0], p[1] - 71*s);
  }
}
function drawSnow(ctx) {
  ctx.fillStyle = "rgba(255,255,255,.9)";
  const n = 140 + G.storm * 110;
  for (let i = 0; i < n; i++) {
    const x = ((i * 173 + G.time * (30 + G.storm * 26) * (1 + (i % 5) * .2)) % 1320) - 20;
    const y = ((i * 271 + G.time * (52 + (i % 7) * 9)) % 740) - 10;
    ctx.beginPath(); ctx.arc(x, y, 1.4 + (i % 4) * .8, 0, 7); ctx.fill();
  }
  if (G.storm >= 4) { ctx.fillStyle = "rgba(190,215,245,.14)"; ctx.fillRect(0, 0, 1280, 720); }
}
function drawTrialGates(ctx) {
  TRIAL_GATES.forEach((g, i) => {
    if (!nearCam(g.x, g.y, 1250)) return;
    const p = project(g.x, g.y, 0), s = G.zoom, next = i === (G.trialGate % TRIAL_GATES.length);
    ctx.strokeStyle = next ? "#7fe0a8" : "rgba(127,224,168,.4)"; ctx.lineWidth = next ? 8 : 4;
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 62*s, 26*s, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = next ? "#eafff1" : "rgba(255,255,255,.35)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p[0], p[1] - 58*s, 44*s, 58*s, 0, 0, 7); ctx.stroke();
    if (next) { const grad = ctx.createLinearGradient(p[0], p[1] - 240*s, p[0], p[1]);
      grad.addColorStop(0, "rgba(127,224,168,0)"); grad.addColorStop(1, "rgba(127,224,168,.5)");
      ctx.fillStyle = grad; ctx.fillRect(p[0] - 16*s, p[1] - 240*s, 32*s, 240*s);
      label(ctx, `⏱ TRIAL GATE ${i + 1}/8`, p[0], p[1] - 140*s, "#7fe0a8"); }
  });
  for (const fx of (G.crewFx || [])) { // crew ability shockwave rings
    const p = project(fx.x, fx.y, 0), t = 1 - fx.ttl / fx.max;
    ctx.strokeStyle = fx.color; ctx.globalAlpha = 1 - t; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(p[0], p[1], 40 + t * 260, (40 + t * 260) * .42, 0, 0, 7); ctx.stroke();
    ctx.globalAlpha = 1; label(ctx, fx.text, p[0], p[1] - 90 - t * 50, fx.color);
  }
}
function drawScene(ctx) {
  ctx.save();
  if (G.shake > 0) ctx.translate((Math.random() - .5) * 14 * G.shake, (Math.random() - .5) * 10 * G.shake);
  drawBackdrop(ctx); drawGround(ctx); drawAurora(ctx);
  const items = [];
  for (const h of HOUSES) if (nearCam(h.x, h.y, 1150)) items.push({ y: h.x + h.y, fn: () => {
    const f = box(ctx, h.x, h.y, h.w * .86, h.h * .86, h.z * .86, shade(h.wall, -24), h.wall, h.roof);
    windows(ctx, f, G.power[h.district], h.seed);
  }});
  for (const t of TREES) if (nearCam(t.x, t.y, 1150)) items.push({ y: t.x + t.y, fn: () => drawTree(ctx, t) });
  for (const st of STALLS) items.push({ y: st.x + st.y, fn: () => {
    const f = box(ctx, st.x, st.y, 36, 30, 26, shade(st.c, -30), st.c, "#f4f7fa");
    ctx.fillStyle = "#ffd98a"; ctx.fillRect(f.d[0] + 3, f.d[1] - 14, f.c[0] - f.d[0] - 6, 5);
  }});
  for (const lm of LANDMARKS) items.push({ y: lm.x + lm.y + 30, fn: () => drawLandmark(ctx, lm) });
  for (const boat of BOATS) items.push({ y: boat.x + boat.y + 20, fn: () => drawBoat(ctx, boat) });
  for (const v of VEHICLES) if (nearCam(v.x, v.y, 1150)) items.push({ y: v.x + v.y + 5000, fn: () => drawVehicle(ctx, v) });
  for (const c of COLLECTIBLES) if (!c.taken && nearCam(c.x, c.y, 1100)) items.push({ y: c.x + c.y, fn: () => {
    const p = project(c.x, c.y, 30 + Math.sin(G.time * 3 + c.x) * 7), s = G.zoom;
    ctx.fillStyle = "rgba(255,217,138,.35)"; ctx.beginPath(); ctx.arc(p[0], p[1], 30*s, 0, 7); ctx.fill();
    ctx.fillStyle = "#c0392b"; ctx.fillRect(p[0] - 17*s, p[1] - 17*s, 34*s, 34*s);
    ctx.fillStyle = "#ffd98a"; ctx.fillRect(p[0] - 4*s, p[1] - 17*s, 8*s, 34*s); ctx.fillRect(p[0] - 17*s, p[1] - 4*s, 34*s, 8*s);
    ctx.font = `${18*s}px Trebuchet MS`; ctx.textAlign = "center"; ctx.fillText("🎁", p[0], p[1] - 26*s);
  }});
  for (const l of LAMPS) items.push({ y: l.x + l.y, fn: () => {
    const p = project(l.x, l.y, 0), s = G.zoom;
    ctx.strokeStyle = "#22364e"; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0], p[1] - 46*s); ctx.stroke();
    ctx.fillStyle = "rgba(255,217,138,.28)"; ctx.beginPath(); ctx.arc(p[0], p[1] - 50*s, 17*s, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(p[0], p[1] - 50*s, 5*s, 0, 7); ctx.fill();
  }});
  for (const v of VILLAGERS) if (nearCam(v.x, v.y, 1150))
    items.push({ y: v.x + v.y + 4000, fn: () => drawVillager(ctx, v) });
  items.push({ y: G.player.x + G.player.y + 6000, fn: () => drawPlayer(ctx) });
  items.sort((a, b) => a.y - b.y).forEach(it => it.fn());
  drawRoute(ctx); drawTrialGates(ctx); // nav overlay above rooftops: never hidden
  drawClosures(ctx); drawAvalancheFx(ctx); drawHeli(ctx); drawSnow(ctx);
  ctx.restore();
}
function mapPoint(x, y, w, h) { return [x / WORLD.w * w, y / WORLD.h * h]; }
function drawMapInto(ctx, w, h, big) {
  ctx.fillStyle = "#16304e"; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#cfe0f2"; ctx.beginPath(); ctx.roundRect(6, 6, w - 12, h - 12, 14); ctx.fill();
  const hp = mapPoint(2180, 1450, w, h);
  ctx.fillStyle = "#a9cbe8"; ctx.beginPath(); ctx.ellipse(hp[0], hp[1], w * .17, h * .15, -.4, 0, 7); ctx.fill();
  for (const d of DISTRICTS) {
    const p = mapPoint(d.x, d.y, w, h);
    ctx.beginPath(); ctx.arc(p[0], p[1], d.r / WORLD.w * w, 0, 7);
    ctx.fillStyle = G.power[d.id] ? "rgba(255,183,71,.4)" : "rgba(70,100,140,.35)"; ctx.fill();
    if (big) { ctx.fillStyle = "#22364e"; ctx.font = "bold 16px Trebuchet MS"; ctx.textAlign = "center";
      ctx.fillText(d.name.toUpperCase() + (G.power[d.id] ? " ⚡" : " ✕"), p[0], p[1] - d.r / WORLD.w * w - 6); }
  }
  for (const road of ROADS) {
    ctx.beginPath(); road.forEach((pt, i) => { const p = mapPoint(pt[0], pt[1], w, h); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
    ctx.strokeStyle = "#5d7086"; ctx.lineWidth = big ? 7 : 4; ctx.lineJoin = "round"; ctx.stroke();
  }
  for (const c of CLOSURES) { const p = mapPoint(c.x, c.y, w, h);
    ctx.fillStyle = "#e63946"; ctx.font = `bold ${big ? 24 : 15}px Trebuchet MS`; ctx.textAlign = "center"; ctx.fillText("⛔", p[0], p[1] + 6); }
  for (const lm of LANDMARKS) { const p = mapPoint(lm.x, lm.y, w, h);
    ctx.fillStyle = "#8a2f3d"; ctx.beginPath(); ctx.arc(p[0], p[1], big ? 6 : 4, 0, 7); ctx.fill();
    if (big) { ctx.fillStyle = "#22364e"; ctx.font = "bold 13px Trebuchet MS"; ctx.fillText(lm.name, p[0], p[1] - 11); } }
  const m = G.missions[G.missionIdx];
  if (m) {
    const a = mapPoint(G.player.x, G.player.y, w, h), b = mapPoint(m.x, m.y, w, h);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = "#ff8c42"; ctx.lineWidth = big ? 5 : 3; ctx.setLineDash([9, 6]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#ff8c42"; ctx.font = `bold ${big ? 30 : 19}px Trebuchet MS`; ctx.fillText("★", b[0], b[1] + 8);
  }
  for (const v of VEHICLES) { const p = mapPoint(v.x, v.y, w, h);
    ctx.fillStyle = v.color; ctx.strokeStyle = "#22364e"; ctx.beginPath(); ctx.roundRect(p[0] - 7, p[1] - 5, 14, 10, 3); ctx.fill(); ctx.stroke(); }
  const pp = mapPoint(G.player.x, G.player.y, w, h);
  ctx.fillStyle = "#e63946"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(pp[0], pp[1], big ? 11 : 8, 0, 7); ctx.fill(); ctx.stroke();
  if (big) { ctx.fillStyle = "#22364e"; ctx.font = "bold 26px Trebuchet MS"; ctx.textAlign = "left";
    ctx.fillText("KALTBRUNN VALLEY — FROSTLINE RESCUE MAP", 26, 42);
    ctx.font = "16px Trebuchet MS";
    ctx.fillText(`Task ${Math.min(G.missionIdx + 1, 36)} / 36 · Storm ${["I","II","III","IV","V"][G.storm - 1]} · 6 vehicles · 3 avalanche closures`, 26, 68); }
}
