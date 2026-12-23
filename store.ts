import bank from "./bank.json";
import content from "./content.json";
import { loadProgress, writeProgress } from "./storage";
import confetti from "canvas-confetti";
export const date = (n = 0) => {
  let d = new Date();
  d.setDate(d.getDate() + n);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};
export const regions = [
  "Array Kingdom",
  "Binary Search Citadel",
  "Bit Manipulation Lab",
  "Linked List Dungeon",
  "Stack and Queue Arena",
  "String Valley",
  "Tree Forest",
  "Heap Mountain",
  "Trie Temple",
  "Backtracking Maze",
  "Graph Universe",
  "Greedy Highlands",
  "Dynamic Programming Fortress",
  "Design Workshop",
];
export const topics = [...new Set(bank.map((p) => p.topic))];
export const region = (p) =>
  regions[
    [5, 9, 10, 11, 14, 15, 18, 19, 20, 22, 28, 30, 37, 40].findIndex(
      (n) => topics.indexOf(p.topic) < n,
    )
  ] || regions.at(-1);
export const levels = [
  "Rookie",
  "Explorer",
  "Specialist",
  "Expert",
  "Master",
  "Grandmaster",
  "Legendary",
];
export const thresholds = [0, 200, 700, 1800, 4000, 8500, 15000];
export const xp = (p) =>
  ({ Easy: 10, Medium: 25, Hard: 50, Custom: 25 })[p.diff] || 25;
export const done = (p) => !!p.won;
export const difficulty = (p) =>
  ["Easy", "Medium", "Hard", "Custom"].indexOf(p.diff);
export const slug = (p) => p.url?.split("/problems/")[1]?.split("/")[0];
export const details = (p) =>
  p.diff == "Custom" ? {} : content[slug(p)] || {};
export const clock = (n) =>
  Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
export let db: any,
  refresh = () => {},
  page = "Dashboard",
  active: any,
  mode = "",
  notice = "",
  limit = 0,
  chain = 0;
let timer,
  pending: Promise<boolean> | undefined,
  dirty = false;
export let saveError = "",
  saving = false;
export function flush() {
  dirty = true;
  if (pending) return pending;
  saving = true;
  pending = (async () => {
    try {
      while (dirty) {
        dirty = false;
        await writeProgress(db);
      }
      saveError = "";
      return true;
    } catch (error) {
      saveError =
        error instanceof Error ? error.message : "Storage unavailable";
      return false;
    } finally {
      saving = false;
      pending = undefined;
      refresh();
    }
  })();
  return pending;
}
export function save() {
  void flush();
  refresh();
}
export function toast(s) {
  notice = s;
  refresh();
  clearTimeout(timer);
  timer = setTimeout(() => {
    notice = "";
    refresh();
  }, 3200);
}
export function go(s) {
  page = s;
  window.scrollTo(0, 0);
  refresh();
}
export function openQ(p, m = "Adventure") {
  active = p;
  mode = m;
  if (due(p) && p.hintDate !== date()) {
    p.hint = false;
    p.hintDate = date();
  }
  limit = { "Speed Run": 600, Interview: 2700, Survival: 1200 }[m] || 0;
  go("Workspace");
}
export const score = () =>
  Object.values(db.badges || {}).filter(Boolean).length * 15 +
  db.list.reduce((s, p) => s + (p.points || 0), 0);
export const rank = () => thresholds.filter((n) => score() >= n).length - 1;
export const due = (p) => p.due && p.due <= date();
export function recommend() {
  const weak = {};
  for (const p of db.list)
    weak[p.topic] = (weak[p.topic] || 0) + Number(done(p));
  const priority = (p) =>
    due(p)
      ? -100
      : p.mistake && !done(p)
        ? -50
        : p.status === "Attempted"
          ? -30
          : done(p)
            ? 1000
            : weak[p.topic] + difficulty(p) * 5;
  return [...db.list].sort((a, b) => priority(a) - priority(b));
}
export const week = () => date(-((new Date().getDay() + 6) % 7));
export function daily() {
  if (!db.daily[date()]) {
    const r = recommend()
      .filter((p) => !done(p) || due(p))
      .sort(
        (a, b) =>
          Number(!details(a).tests?.length) - Number(!details(b).tests?.length),
      );
    db.daily[date()] = [
      r[0],
      ...["Easy", "Medium", "Hard", "Custom"].map((d) =>
        r.find((p) => p !== r[0] && p.diff == d),
      ),
    ]
      .filter(Boolean)
      .slice(0, 3)
      .map((p) => p.id);
    saveLater();
  }
  return db.daily[date()]
    .map((id) => db.list.find((p) => p.id === id))
    .filter(Boolean);
}
function saveLater() {
  setTimeout(flush, 0);
}
export function record(p, status, extra = {}) {
  let event = {
    id: p.id,
    date: date(),
    time: Date.now(),
    seconds: p.seconds || 0,
    status,
    mode,
    hint: !!p.hint,
    ...extra,
  };
  db.log.unshift(event);
  if (
    status.startsWith("Failed") ||
    /^(Wrong Answer|Runtime Error|Syntax Error|Time Limit Exceeded)/.test(
      status,
    )
  )
    reactTo("think", "Take another pass. Your progress is safe.");
  p.recent = event.time;
  if (!done(p)) p.status = "Attempted";
  save();
  return event;
}
export function rate(p, r) {
  p.stage =
    r === 0
      ? 0
      : r === 1
        ? Math.max(0, (p.base || 0) - 1)
        : Math.min(4, (p.base || 0) + r - 2);
  p.rating = r;
  p.due = date([1, 3, 7, 14, 30][p.stage]);
  p.status = r === 3 ? "Mastered" : r < 2 ? "Needs Revision" : "Solved";
  save();
}
export function win(p, status, extra = {}) {
  const prev = rank(),
    revision = done(p) && due(p) && p.last !== date(),
    first = !done(p);
  const event: any = record(p, status, extra);
  if (!first && !revision) {
    reactTo("win", "Already credited");
    toast(status + " · Already credited");
    return;
  }
  const duplicate =
    first &&
    p.diff !== "Custom" &&
    p.url &&
    db.list.some(
      (q) => q !== p && q.url === p.url && q.diff !== "Custom" && done(q),
    );
  let award = duplicate ? 0 : first ? xp(p) + (p.hint ? 0 : 5) : 10;
  const fight = battle(p.topic);
  const hit = first && fight.stages.includes(p);
  const killed = hit && fight.stages.every((q) => q === p || q.won);
  if (killed && !p.boss) {
    award += 25;
    p.boss = true;
  }
  let chest = false;
  p.base = first ? 0 : Math.min(4, (p.stage || 0) + 1);
  p.won = true;
  p.last = date();
  p.points = (p.points || 0) + award;
  p.independent = !p.hint;
  p.usedHint = p.usedHint || p.hint;
  event.win = true;
  event.revision = !!revision;
  rate(p, p.hint ? 1 : 2);
  const team = daily();
  if (
    team.length &&
    team.every((q) => q.last === date()) &&
    !db.bonuses[date()]
  ) {
    chest = true;
    award += 30;
    p.points += 30;
    db.bonuses[date()] = true;
  }
  if (db.log.filter((e) => e.win && e.date >= week()).length === 7) {
    award += 70;
    p.points += 70;
  }
  event.xp = award;
  const mastered =
    first && topics.includes(p.topic) && masteredTopics().includes(p.topic);
  const promotion = rank() > prev;
  reactTo(
    [
      promotion ? "level" : "",
      killed ? "boss" : "",
      hit ? "strike" : "",
      chest ? "chest" : "",
      mastered ? "mastery" : "",
      "win",
    ].join(" "),
    [
      promotion ? "Rank up · " + levels[rank()] : "",
      killed
        ? fight.name + " defeated · " + p.topic + " blade unlocked"
        : hit
          ? p.kind === "Follow-up"
            ? "Special attack −50 HP"
            : "Strike −25 HP"
          : "",
      chest ? "Daily treasure +30 XP" : "",
      mastered ? p.topic + " sigil unlocked" : "",
    ]
      .filter(Boolean)
      .join(" • ") || "Victory! +" + award + " XP",
  );
  if (mode === "Survival") chain++;
  if (!db.reduce && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    confetti({ particleCount: 96, spread: 85, disableForReducedMotion: true });
  if (db.sound) {
    let a = new AudioContext(),
      o = a.createOscillator(),
      v = a.createGain();
    v.gain.value = 0.06;
    o.frequency.setValueAtTime(440, a.currentTime);
    o.frequency.exponentialRampToValueAtTime(880, a.currentTime + 0.3);
    o.connect(v);
    v.connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.35);
    o.onended = () => a.close();
  }
  let count = db.list.filter(done).length;
  toast(
    (rank() > prev
      ? "Level up! " + levels[rank()]
      : [10, 25, 50, 100, 250, 500].includes(count)
        ? count + " solved!"
        : revision
          ? "Revision complete"
          : "Quest complete") +
      "  +" +
      award +
      " XP",
  );
  save();
}
export function resetChain() {
  chain = 0;
}
export function make(p) {
  return {
    ...p,
    won: p.status === "Done",
    points: p.status === "Done" ? xp(p) : 0,
    status: p.status === "Done" ? "Solved" : "Not Started",
    independent: p.notes?.startsWith("Solved independently"),
  };
}
export async function init(fn) {
  refresh = fn;
  db = (await loadProgress()) || {
    list: bank.map(make),
    log: [],
    daily: {},
    bonuses: {},
    name: "Mohit",
    sandbox: {
      id: "sandbox",
      name: "Python Sandbox",
      draft: 'print("Hello, Quest!")',
    },
  };
  daily();
  // A clean tab must never write stale progress on close.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && dirty && !pending) void flush();
  });
  refresh();
}
export function untimed() {
  limit = 0;
  mode = "Practice";
  save();
}

export const guardians = [
  "Array Titan",
  "Hash Wraith",
  "Twin Lancers",
  "Window Watcher",
  "Prefix Oracle",
  "Binary Search Sentinel",
  "Boundary Knight",
  "Gear Golem",
  "Sweep Specter",
  "XOR Phantom",
  "Linked List Serpent",
  "Stack Colossus",
  "Monotone Keeper",
  "Deque Duelist",
  "String Siren",
  "Root Keeper",
  "Elder Ent",
  "Branch Warden",
  "Heap Guardian",
  "Trie Guardian",
  "Recursion Hydra",
  "Backtracking Minotaur",
  "Graph Overlord",
  "Grid Leviathan",
  "Order Weaver",
  "Distance Hunter",
  "Union Twins",
  "Orbit Emperor",
  "Gilded Scarab",
  "Desert Monarch",
  "Memory Drake",
  "Grid Dragon",
  "Knapsack Mimic",
  "Sequence Wyvern",
  "Interval Dragon",
  "Dynamic Programming Dragon",
  "Mask Phantom",
  "Segment Sentinel",
  "Fenwick Giant",
  "Grandmaster Algorithm King",
];
export function battle(topic: string) {
  const candidates = db.list
    .filter(
      (p) => p.topic === topic && p.kind === "Main" && details(p).tests?.length,
    )
    .sort((a, b) => difficulty(b) - difficulty(a) || a.id.localeCompare(b.id));
  const pair =
    candidates.find((q) =>
      db.list.some((f) => f.id === q.id + "F" && details(f).tests?.length),
    ) || candidates[0];
  const stages = [
    candidates.find((p) => p !== pair),
    pair,
    db.list.find((p) => p.id === pair?.id + "F"),
  ].filter(Boolean);
  const hp = stages.reduce(
    (total, p) => total + (p.won ? 0 : p.kind === "Follow-up" ? 50 : 25),
    0,
  );
  return {
    stages,
    hp,
    name: guardians[topics.indexOf(topic)],
    defeated: !!stages.length && !hp,
  };
}
export let reaction = "",
  celebration = "";
let endReaction;
export function reactTo(action: string, title = "") {
  reaction = action;
  celebration = title;
  clearTimeout(endReaction);
  endReaction = setTimeout(
    () => {
      reaction = "";
      celebration = "";
      refresh();
    },
    action === "think" ? 2100 : 4200,
  );
  refresh();
}
export function masteredTopics() {
  return topics.filter((t) => db.list.filter((p) => p.topic === t).every(done));
}
