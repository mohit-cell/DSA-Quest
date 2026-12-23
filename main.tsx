import { enabled, HeroModel, Character, Arena, Companion } from "./RPG";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "framer-motion";
import {
  PanelLeftClose,
  PanelLeftOpen,
  LayoutDashboard,
  Map,
  LibraryBig,
  Swords,
  ChartNoAxesCombined,
  RefreshCw,
  BookOpen,
  Settings,
  Flame,
  Zap,
  ChevronRight,
  ChevronLeft,
  Volume2,
  VolumeX,
  Menu,
  X,
  Orbit,
  Trophy,
  ArrowRight,
  Clock3,
  Target,
  Check,
  Braces,
  Layers,
  Shield,
  Shuffle,
  Timer,
  Skull,
  Bug,
  Brain,
  CodeXml,
  Plus,
  Search,
  Sun,
  Moon,
  Star,
  Bookmark,
  Castle,
  Route,
  Medal,
  GraduationCap,
  History,
  Play,
  Square,
  RotateCcw,
  Boxes,
} from "lucide-react";
import * as S from "./store";
import {
  db,
  page,
  go,
  save,
  date,
  done,
  daily,
  openQ,
  rank,
  levels,
  thresholds,
  score,
  region,
  regions,
  xp,
  topics,
  due,
  details,
} from "./store";
import Landscape from "./art";
import Workspace, { Reference } from "./Workspace";
import {
  SettingsPanel,
  Library,
  World,
  Review,
  Analytics,
  Achievements,
} from "./Pages";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "./style.css";
const Structures = React.lazy(() => import("./Structure"));
const Lab = React.lazy(() => import("./Lab"));
const nav = {
  Dashboard: LayoutDashboard,
  "World Map": Map,
  Problems: Layers,
  "Game Modes": Swords,
  Visualizations: Orbit,
  "Python Lab": Boxes,
  Revision: RefreshCw,
  Analytics: ChartNoAxesCombined,
  Achievements: Trophy,
  "Python Library": BookOpen,
  Character: Shield,
  Settings,
};
function sword() {
  return (
    <svg width="36" height="38" viewBox="0 0 32 32" fill="#37efc0">
      <path d="M29 2v8L14 25l-7-7L22 2z" />
      <path fill="#fff" d="M27 4h-4L10 18l2 2z" />
      <path stroke="#13ad98" strokeWidth="4" d="M5 14l13 13M10 22l-7 7" />
    </svg>
  );
}
export function Avatar() {
  return (
    <div
      className="avatar"
      style={{ filter: "hue-rotate(" + (db.color || 0) + "deg)" }}
    >
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path fill={db.scarf || "#c53252"} d="M1 40 8 31 32 31 39 40Z" />
        <path
          fill={db.suit || "#6581b8"}
          d="M5 18Q20 -7 35 18L33 29 20 37 7 29Z"
        />
        <path fill="#0a1a33" d="M6 15 20 20 34 15 30 27 20 33 10 27Z" />
        <path
          fill="#ffda86"
          d="M3 8 9 15 20 19 31 15 37 8 34 18 20 21 6 18ZM20 2 23 14 20 19 17 14Z"
        />
        <path
          fill={db.dye || "#46ffd3"}
          d="M10 20 18 23 16 25 12 24ZM30 20 22 23 24 25 28 24Z"
        />
      </svg>
    </div>
  );
}
export function progress(n, t) {
  return (
    <div className="track">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: (100 * n) / (t || 1) + "%" }}
      />
    </div>
  );
}
export function streak() {
  let days = new Set(db.log.filter((e) => e.win).map((e) => e.date)),
    n = 0,
    i = days.has(date()) ? 0 : 1;
  while (days.has(date(-i++))) n++;
  return n;
}
function Player() {
  const a = rank(),
    next = thresholds[a + 1];
  return (
    <section className="player">
      <div className="row">
        <Shield size={19} className="mint" />
        <h2>Player stats</h2>
        <button
          className="ml-auto bare"
          aria-label="Analytics"
          onClick={() => go("Analytics")}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="row mt-5 mb-4">
        <Avatar />
        <div>
          <h2>{db.name}</h2>
          <strong className="mint">
            {levels[a]} · Level {a + 1}
          </strong>
        </div>
      </div>
      <div className="row small mb-2">
        <b>{score()} XP</b>
        <span className="ml-auto">
          {next ? next - score() + " XP to " + levels[a + 1] : "Top rank"}
        </span>
      </div>
      {progress(score() - thresholds[a], (next || score()) - thresholds[a])}
      <div className="flex mt-5 justify-between">
        {["Easy", "Medium", "Hard"].map((d) => (
          <div key={d} className={d}>
            <b className="text-xl block">
              {db.list.filter((p) => p.diff === d && done(p)).length}
            </b>
            {d}
          </div>
        ))}
      </div>
    </section>
  );
}
export function ProblemRow({ p, m = "Adventure", dailyRow = false }) {
  let complete = dailyRow ? p.last === date() : done(p),
    I = complete
      ? Check
      : p.diff == "Easy"
        ? Braces
        : p.diff == "Hard"
          ? Skull
          : Layers;
  return (
    <button className="problem row" onClick={() => openQ(p, m)}>
      <span className={"tile " + (complete ? "Easy" : p.diff)}>
        <I size={19} />
      </span>
      <div className="min-w-0 flex-1">
        <b className="block truncate">{p.name}</b>
        <div className="small truncate mt-1">
          <span className={p.diff}>{p.diff}</span>　·　{p.topic}
          {!dailyRow && "　·　" + p.status}
        </div>
      </div>
      <strong className="gold">{complete ? "✓" : "+" + xp(p) + " XP"}</strong>
      <ChevronRight size={16} />
    </button>
  );
}
const modes = [
  ["Speed Run", Timer, "10 minutes on the clock", "#31dbff"],
  ["Boss Battle", Skull, "Defeat a regional boss", "#ff637e"],
  ["Interview", GraduationCap, "45 minutes without hints", "#b494ff"],
  ["Survival", Flame, "Climb through difficulties", "#ffae54"],
  ["Mystery", Shuffle, "Try an unknown problem", "#53eeaf"],
  ["Debugging", Bug, "Repair broken Python", "#fa89e8"],
  ["Complexity", Brain, "Analyze time and space", "#6baaff"],
  ["Sandbox", CodeXml, "Run Python freely", "#61f0cd"],
  ["Daily Quest", Target, "Finish today’s set", "#ffb653"],
  ["Adventure", Map, "Explore the world", "#44d5ff"],
  ["Revision", History, "Review past work", "#aaaaff"],
] as const;
function Modes({ short = false }) {
  function start(s) {
    const pool = db.list.filter(
      (p) => (!done(p) || s === "Speed Run") && details(p).tests?.length,
    );
    const pick = (l) => l[Math.floor(Math.random() * l.length)];
    if (s === "Boss Battle") return go("Boss Battle");
    if (s == "Adventure") return go("World Map");
    if (s == "Revision" || s == "Complexity") return go(s);
    if (s == "Sandbox") return openQ(db.sandbox, s);
    if (s == "Daily Quest")
      return daily().find((p) => p.last !== date())
        ? openQ(
            daily().find((p) => p.last !== date()),
            s,
          )
        : S.toast("Daily quests complete");
    if (s == "Debugging")
      return openQ(
        db.list.find((p) => S.slug(p) == "two-sum"),
        s,
      );
    S.resetChain();
    let d =
      s == "Boss Battle"
        ? "Hard"
        : s == "Interview"
          ? "Medium"
          : s == "Mystery"
            ? ""
            : "Easy";
    let p = pick(
      pool.filter(
        (p) =>
          (!d || p.diff == d) &&
          (s != "Boss Battle" || details(p).tags.length > 1),
      ),
    );
    if (p) openQ(p, s);
    else S.toast("No matching unsolved tests remain");
  }
  return (
    <>
      <div className="row mb-4">
        <Swords size={21} className="mint" />
        <h2>Game modes</h2>
        {short && (
          <button className="link ml-auto" onClick={() => go("Game Modes")}>
            View all <ArrowRight size={15} />
          </button>
        )}
      </div>
      <div className="cards">
        {modes.slice(0, short ? 3 : undefined).map(([s, I, desc, color]) => (
          <button
            key={s}
            className="mode row"
            style={{ "--accent": color } as any}
            onClick={() => start(s)}
          >
            <span className="tile">
              <I size={26} />
            </span>
            <div>
              <h3>
                <span>{s}</span>
                {s == "Interview" ? " Mode" : ""}
              </h3>
              <small>{desc}</small>
            </div>
            <ChevronRight className="ml-auto" size={16} />
          </button>
        ))}
      </div>
    </>
  );
}
function Dashboard() {
  let p =
      db.list.find((q) => q.id === db.resume && !done(q)) ||
      db.list.find((q) => !done(q)) ||
      db.list[0],
    r = region(p),
    list = db.list.filter((q) => region(q) == r),
    n = list.filter(done).length,
    team = daily(),
    k = team.filter((q) => q.last === date()).length;
  return (
    <>
      <div
        className="hero"
        onPointerMove={(e) => {
          if (
            db.reduce ||
            matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            return;
          let rect = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty(
            "--px",
            ((e.clientX - rect.left) / rect.width - 0.5) * 13 + "px",
          );
        }}
      >
        <Landscape
          knight={false}
          type={db.biome == null ? regions.indexOf(r) : db.biome}
        />
        <HeroModel />
        <div className="shade" />
        <div className="relative">
          <strong className="eyebrow">
            <Map size={16} /> ADVENTURE MODE
          </strong>
          <h1>{r}</h1>
          <div className="row mb-3">
            <span>
              Region {String(regions.indexOf(r) + 1).padStart(2, "0")}
            </span>
            <i /> {n} / {list.length} solved
          </div>
          {progress(n, list.length)}
          <div className="row mt-6">
            <button className="primary" onClick={() => openQ(p)}>
              <Play size={16} fill="currentColor" />
              Continue Quest
            </button>
            <button className="glass" onClick={() => go("World Map")}>
              <Map size={17} />
              World Map
            </button>
          </div>
        </div>
      </div>
      <div className="split my-6">
        <section>
          <div className="row mb-3">
            <Target className="mint" size={21} />
            <h2>Daily quests</h2>
            <strong className="pill">
              {k} / {team.length}
            </strong>
            <span className="ml-auto small">+30 XP bonus</span>
          </div>
          {team.map((p) => (
            <ProblemRow dailyRow key={p.id} p={p} m="Daily Quest" />
          ))}
          {!team.length && "All caught up"}
        </section>
        <Player />
      </div>
      <Modes short />
      <section className="mt-6">
        <h2>Weekly challenge</h2>
        <p>
          Complete seven quests or scheduled reviews this week for 70 bonus XP.
        </p>
        {progress(
          Math.min(7, db.log.filter((e) => e.win && e.date >= S.week()).length),
          7,
        )}
      </section>
    </>
  );
}
function Complexity() {
  let [n, set] = useState(0),
    [answer, A] = useState(""),
    [show, B] = useState(false);
  const [code, solution] = [
    [
      "for x in nums:\n    for y in nums:\n        print(x+y)",
      "O(n²) time, O(1) extra space. Every value pairs with all n values.",
    ],
    [
      "seen = set(nums)",
      "Expected O(n) time and O(n) space. Each distinct key occupies a slot.",
    ],
    [
      "while n > 1:\n    n //= 2",
      "O(log n) time, O(1) space in the word model. Each step halves n.",
    ],
  ][n];
  return (
    <section>
      <pre>{code}</pre>
      <input
        value={answer}
        placeholder="Time and space"
        onChange={(e) => A(e.target.value)}
      />
      <button onClick={() => B(true)} disabled={!answer}>
        Reveal
      </button>
      {show && (
        <p>
          {solution}
          <button
            onClick={() => {
              set((n + 1) % 3);
              A("");
              B(false);
            }}
          >
            Next
          </button>
        </p>
      )}
    </section>
  );
}
function App() {
  let [mobile, toggle] = useState(false);
  useEffect(() => {
    function key(e) {
      if ((e.metaKey || e.ctrlKey) && e.key == "k") {
        e.preventDefault();
        go("Problems");
      }
      if (e.key == "Escape") toggle(false);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const Panel =
    {
      Character,
      "Boss Battle": Arena,
      Dashboard,
      "Game Modes": Modes,
      Problems: Library,
      "World Map": World,
      Analytics,
      Achievements,
      Settings: SettingsPanel,
      Revision: Review,
      Visualizations: Lab,
      "Python Lab": Structures,
      Workspace,
      "Python Library": Reference,
      Complexity,
    }[page] || Dashboard;
  return (
    <div
      style={
        {
          "--biome":
            "hsl(" + ((169 + (db.biome || 0) * 43) % 360) + " 70% 60%)",
        } as any
      }
      className={
        (db.light ? "light " : "") +
        (db.reduce ? "reduce " : "") +
        "app" +
        (db.rail ? " rail" : "") +
        (db.graphics === "Low" ? " lowFX" : "")
      }
    >
      <aside id="navigation" className={mobile ? "visibleNav" : ""}>
        <div className="row brand">
          {sword()}
          <div>
            DSA <span className="mint">Quest</span>
            <small>Road to Grandmaster</small>
          </div>
          <button className="mobile" onClick={() => toggle(false)}>
            <X />
          </button>
        </div>
        {Object.entries(nav).map(([s, I], i) => (
          <React.Fragment key={s}>
            {[0, 6, 9].includes(i) && (
              <label>
                {i === 0 ? "Explore" : i === 6 ? "Progress" : "Resources"}
              </label>
            )}
            <button
              aria-label={s}
              title={s}
              className={page == s ? "selected" : ""}
              onClick={() => {
                toggle(false);
                go(s);
              }}
            >
              <I size={19} />
              <span>{s}</span>
              {s == "Revision" && db.list.some(due) && (
                <span className="pill">{db.list.filter(due).length}</span>
              )}
            </button>
          </React.Fragment>
        ))}
        <button
          title={db.name}
          aria-label="Player settings"
          className="account"
          onClick={() => go("Settings")}
        >
          <Avatar />
          <div>
            {db.name}
            <small>
              {levels[rank()]} · Lv. {rank() + 1}
            </small>
          </div>
          <ChevronRight className="ml-auto" size={16} />
        </button>
      </aside>
      <main>
        <header className="row">
          <button className="mobile" onClick={() => toggle(true)}>
            <Menu />
          </button>
          <button
            className="railSwitch bare"
            aria-controls="navigation"
            aria-expanded={!db.rail}
            aria-label={db.rail ? "Expand sidebar" : "Collapse sidebar"}
            title={db.rail ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => {
              db.rail = !db.rail;
              save();
            }}
          >
            {db.rail ? <PanelLeftOpen /> : <PanelLeftClose />}
          </button>
          <h2>{page}</h2>
          <span
            className="small hidden md:block"
            title="Saved in this browser on this Mac"
          >
            {S.saveError
              ? "Save failed"
              : S.saving
                ? "Saving…"
                : "✓ Saved locally"}
          </span>
          <div className="ml-auto row">
            <button aria-label="Search" onClick={() => go("Problems")}>
              <Search size={18} />
              <kbd>⌘ K</kbd>
            </button>
            <b className="orange row" title="Day streak">
              <Flame size={19} fill="currentColor" />
              {streak()}
            </b>
            <b className="gold row">
              <Zap size={17} fill="currentColor" />
              {score()} XP
            </b>
            <button
              aria-label="Toggle sound"
              className="bare"
              onClick={() => {
                db.sound = !db.sound;
                save();
              }}
            >
              {db.sound ? <Volume2 /> : <VolumeX />}
            </button>
            <button
              aria-label="Switch theme"
              className="bare"
              onClick={() => {
                db.light = !db.light;
                save();
              }}
            >
              {db.light ? <Moon /> : <Sun />}
            </button>
          </div>
        </header>
        {S.saveError && (
          <section role="alert" className="Hard">
            Changes not saved. {S.saveError}{" "}
            <button onClick={() => go("Settings")}>Open backup settings</button>
          </section>
        )}
        <motion.article
          key={page + S.active?.id + S.mode}
          initial={db.reduce ? false : { opacity: 0.4, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <React.Suspense fallback="Loading…">
            <Panel />
          </React.Suspense>
        </motion.article>
      </main>
      <Companion />
      {S.notice && (
        <div role="status" className="toast">
          {S.notice}
        </div>
      )}
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
S.init(() => root.render(<App />)).catch((e) =>
  root.render(
    <p style={{ color: "white" }}>Storage unavailable. {String(e)}</p>,
  ),
);
