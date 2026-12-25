// FROSTLINE world data: the Kaltbrunn valley, its districts, landmarks,
// six rescue vehicles, avalanche closures and the 36-task dispatch board.
"use strict";
const WORLD = { w: 2600, h: 1800 };
const DISTRICTS = [
  { id: "market", name: "Market Row", x: 1180, y: 820, r: 330, color: "#ffb347" },
  { id: "harbor", name: "Frozen Harbor", x: 2050, y: 1330, r: 330, color: "#7fd4ff" },
  { id: "castle", name: "Castle Heights", x: 620, y: 420, r: 300, color: "#d9b8ff" },
  { id: "station", name: "Rescue Station", x: 900, y: 1150, r: 280, color: "#7fe0a8" },
  { id: "pine", name: "Pinewood", x: 1750, y: 480, r: 310, color: "#ffd98a" },
];
const LANDMARKS = [
  { id: "castle", name: "Kaltbrunn Castle", x: 560, y: 330, kind: "castle" },
  { id: "market", name: "Christmas Market", x: 1240, y: 800, kind: "market" },
  { id: "lighthouse", name: "Harbor Lighthouse", x: 2320, y: 1420, kind: "lighthouse" },
  { id: "station", name: "Valley Rescue Station", x: 880, y: 1120, kind: "station" },
  { id: "garage", name: "Rescue Garage", x: 1010, y: 1240, kind: "garage" },
  { id: "chapel", name: "Snow Chapel", x: 1560, y: 980, kind: "chapel" },
  { id: "bridge", name: "Lantern Bridge", x: 1680, y: 1180, kind: "bridge" },
  { id: "pass", name: "Avalanche Pass", x: 1900, y: 300, kind: "pass" },
];
const ROADS = [
  [[240,1500],[880,1120],[1240,800],[1560,980],[2050,1330],[2320,1420]],
  [[880,1120],[1010,1240],[1680,1180],[2050,1330]],
  [[1240,800],[620,420],[560,330]],
  [[1240,800],[1750,480],[1900,300]],
  [[620,420],[1750,480]],
  [[240,1500],[900,1500],[1680,1180]],
];
const VEHICLES = [
  { id: "ambulance", name: "Ambulance A-1", x: 950, y: 1180, color: "#f4f7fa", stripe: "#e63946", speed: 330, grip: .92 },
  { id: "plow", name: "Snowplow P-2", x: 1080, y: 1280, color: "#ffb347", stripe: "#27435f", speed: 240, grip: 1 },
  { id: "suv", name: "Rescue SUV R-3", x: 820, y: 1040, color: "#e63946", stripe: "#ffffff", speed: 380, grip: .88 },
  { id: "sled", name: "Snowmobile S-4", x: 1300, y: 880, color: "#2a9d8f", stripe: "#ffd98a", speed: 460, grip: .8 },
  { id: "utility", name: "Utility Truck U-5", x: 1980, y: 1260, color: "#457b9d", stripe: "#ffd98a", speed: 300, grip: .9 },
  { id: "rally", name: "Ice Rally Car I-6", x: 1620, y: 1060, color: "#7b5ea7", stripe: "#7fd4ff", speed: 520, grip: .74 },
];
const CLOSURES = [
  { x: 1900, y: 300, name: "Avalanche Pass — CLOSED" },
  { x: 420, y: 620, name: "Castle road drift — CLOSED" },
  { x: 2160, y: 1020, name: "Harbor causeway ice — CLOSED" },
];
const TASK_TEMPLATES = [
  { kind: "rescue", verb: "Rescue", line: "A stranded family is waving a lantern. Reach them and press F." },
  { kind: "evacuate", verb: "Evacuate", line: "The roof is groaning under snow. Walk them out before it gives." },
  { kind: "medical", verb: "Deliver medicine", line: "Insulin and bandages, captain. The cold is the clock." },
  { kind: "power", verb: "Restore power", line: "A feeder line is down. Repair it and watch the windows light." },
  { kind: "clear", verb: "Clear the road", line: "Drifts have swallowed the route. Open it for the next crew." },
  { kind: "parcel", verb: "Deliver parcels", line: "Christmas parcels for the cut-off houses. Do not let the storm win." },
];
const TASK_PLACES = [
  "Market Row stalls","the frozen harbor","Castle Heights gate","Pinewood cabins","Lantern Bridge",
  "the snow chapel","Rescue Station yard","the lighthouse steps","the old mill","the skating pond",
  "the bakery lane","the watchtower","the ferry landing","the schoolhouse","the timber yard",
  "the inn courtyard","the bell tower","the ice rink","the boathouse","the post office",
];
function buildMissions() {
  const missions = [];
  for (let i = 0; i < 36; i++) {
    const t = TASK_TEMPLATES[i % 6];
    const d = DISTRICTS[i % DISTRICTS.length];
    const ang = i * 2.399963; // golden-angle spread inside the district
    const rad = 90 + (i % 5) * 42;
    missions.push({
      n: i + 1, kind: t.kind, district: d.id,
      title: `${t.verb} — ${TASK_PLACES[i % TASK_PLACES.length]}`,
      text: t.line,
      x: Math.round(d.x + Math.cos(ang) * rad),
      y: Math.round(d.y + Math.sin(ang) * rad * .72),
      reward: 40 + (i % 6) * 15,
    });
  }
  missions[0] = { n: 1, kind: "rescue", district: "market", title: "Rescue — Christmas Market",
    text: "A choir is trapped behind the market stalls. Reach the amber marker and press F.",
    x: 1240, y: 800, reward: 60 };
  return missions;
}
const RADIO_LINES = [
  "Captain, the valley lights are failing district by district. Keep the route open.",
  "Eagle-7 has your objective lit. Follow the amber route, not the drifts.",
  "Storm severity is climbing. Vehicles grip better on the ploughed roads.",
  "Every district you relight is a hundred windows saying thank you.",
  "Avalanche closures are marked red on your map. Route around them.",
  "The market choir is singing to stay warm. Bring them home, captain.",
];
const BOATS = [
  { x: 2020, y: 1520, color: "#c0392b", name: "SS Noel" },
  { x: 2230, y: 1600, color: "#2a6f97", name: "Ice Carol" },
  { x: 2420, y: 1520, color: "#1e8449", name: "Frost Ferry" },
];
const COLLECTIBLES = [];
for (let i = 0; i < 24; i++) {
  const d = DISTRICTS[i % DISTRICTS.length];
  COLLECTIBLES.push({ x: d.x + Math.cos(i * 1.7) * 210, y: d.y + Math.sin(i * 1.7) * 150, taken: false });
}
const TRIAL_GATES = [
  { x: 1240, y: 800 }, { x: 1560, y: 980 }, { x: 2050, y: 1330 }, { x: 1680, y: 1180 },
  { x: 1010, y: 1240 }, { x: 880, y: 1120 }, { x: 620, y: 420 }, { x: 1750, y: 480 },
];
// --- Living valley (att3): the valley is inhabited, not a diorama. ---
// 48 named villagers carry lanterns between districts along the roads;
// greeting one (walk close) earns rescue points and feeds the combo.
const VILLAGER_NAMES = ["Greta","Hans","Marta","Otto","Lena","Fritz","Anna","Karl","Ida","Bruno",
  "Elsa","Hugo","Nora","Emil","Rosa","Anton","Mia","Paul","Lotte","Max",
  "Clara","Felix","Hedwig","Jonas","Sofie","Wilhelm","Alma","Ernst","Frieda","Ludwig",
  "Johanna","Georg","Berta","Rudolf","Selma","August","Lina","Heinrich","Ottilie","Emmerich",
  "Wilma","Konrad","Agathe","Leopold","Minna","Theodor","Bertha","Alwin"];
const VILLAGER_COATS = ["#c0392b","#2a6f97","#1e8449","#7b5ea7","#b7950b","#a0522d","#38618c","#8a2f3d"];
const VILLAGERS = [];
for (let i = 0; i < 48; i++) {
  const road = ROADS[i % ROADS.length];
  const seg = i % (road.length - 1);
  const t = ((i * 37) % 100) / 100;
  VILLAGERS.push({
    name: VILLAGER_NAMES[i], coat: VILLAGER_COATS[i % VILLAGER_COATS.length],
    road: i % ROADS.length, seg, t, dir: i % 2 ? 1 : -1,
    speed: .014 + (i % 5) * .004, phase: i * 1.37, greeted: 0,
    x: road[seg][0] + (road[seg + 1][0] - road[seg][0]) * t,
    y: road[seg][1] + (road[seg + 1][1] - road[seg][1]) * t,
  });
}
// Dynamic avalanche watch: a warning counts down, then a fresh slide
// buries one pass (rotating) and the valley shakes. Never the same twice.
const AVALANCHE_SPOTS = [
  { x: 1900, y: 300, name: "Avalanche Pass" },
  { x: 420, y: 620, name: "Castle road drift" },
  { x: 2160, y: 1020, name: "Harbor causeway ice" },
  { x: 1680, y: 1180, name: "Lantern Bridge approach" },
];
const COMBO_WINDOW = 20; // seconds to chain the next good deed
