import { monsters, Portrait } from "./Bestiary";
import { bond, kingdoms, magic } from "./fantasy";
import { Valley } from "./Valley";
import { energy, rankGear } from "./appearance";
import { FlatAvatar } from "./FlatAvatar";
import React, { useState, useEffect, Suspense } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Box,
  Shirt,
  Shield,
  Check,
  Music,
  VolumeX,
} from "lucide-react";
import {
  db,
  battle,
  topics,
  guardians,
  save,
  refresh,
  rank,
  levels,
  thresholds,
  score,
  masteredTopics,
  openQ,
  go,
  done,
  date,
  daily,
  active,
  mode,
  celebration,
  reaction,
  page,
  toast,
} from "./store";
const Realm = React.lazy(() => import("./Realm"));
let webgl;
export function enabled() {
  if (db.flat) return false;
  if (webgl == null) {
    try {
      const c = document.createElement("canvas").getContext("webgl2");
      webgl = !!c;
      c?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}
class Boundary extends React.Component<any, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    webgl = false;
    toast("3D unavailable · switched to 2D");
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export function View({ fallback = null, ...props }: any) {
  if (!enabled()) return fallback;
  return (
    <Boundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <Realm {...props} />
      </Suspense>
    </Boundary>
  );
}
export function GraphicOptions() {
  return (
    <>
      <h2>Display & audio</h2>
      <div className="row flex-wrap my-4">
        <button
          className={db.flat ? "" : "selected"}
          onClick={() => {
            db.flat = !db.flat;
            save();
          }}
        >
          <Box size={16} />
          {db.flat ? "Enable 3D" : "Switch to 2D"}
        </button>
        <select
          aria-label="Graphics quality"
          value={db.graphics || "Medium"}
          onChange={(e) => {
            db.graphics = e.target.value;
            save();
          }}
        >
          {["Low", "Medium", "High", "Ultra"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button
          onClick={() => {
            db.music = !db.music;
            save();
          }}
        >
          {db.music ? <Music size={16} /> : <VolumeX size={16} />} Music{" "}
          {db.music ? "on" : "off"}
        </button>
      </div>
      <small>
        Drag to orbit, pinch or scroll to zoom. Music pauses during coding. All
        progress and controls work in 2D.
      </small>
    </>
  );
}
function useMusic() {
  const audible = db.music && page !== "Workspace";
  useEffect(() => {
    if (!audible) return;
    let ctx = new AudioContext(),
      step = 0;
    const resume = () => ctx.resume();
    window.addEventListener("pointerdown", resume);
    function note() {
      if (document.hidden || ctx.state !== "running") return;
      const hz = [220, 329.63, 440, 493.88, 392, 329.63, 246.94, 293.66][
        step++ % 8
      ];
      const osc = ctx.createOscillator(),
        gain = ctx.createGain(),
        now = ctx.currentTime;
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.025, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.7);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(now + 3);
    }
    const id = setInterval(note, 820);
    return () => {
      clearInterval(id);
      window.removeEventListener("pointerdown", resume);
      ctx.close();
    };
  }, [audible]);
}
export function Companion() {
  useMusic();
  const [open, O] = useState(false);
  const coding = page === "Workspace";
  useEffect(() => O(false), [page]);
  const team = daily(),
    reviews = db.list
      .filter((p) => p.due && p.due <= date(1))
      .sort((a, b) => a.due.localeCompare(b.due));
  const label =
    celebration ||
    (reviews.length
      ? reviews.length + " reviews due by tomorrow"
      : team.every((p) => p.last === date())
        ? "All daily quests completed."
        : "One checkpoint at a time.");
  return (
    <>
      <button
        aria-label="Pip companion"
        className={"pip " + (reaction ? "cheer" : coding ? "attentive" : "")}
        title={label}
        onClick={() => O(!open)}
      >
        <svg viewBox="0 0 56 56" aria-hidden="true">
          <path fill="#f8cf7c" d="M9 23 4 2 22 16H34L52 2 47 23Z" />
          <path
            fill="#4ccbb9"
            d="M7 21 20 12 28 6 36 12 49 21 46 40 28 53 10 40Z"
          />
          <path
            fill="#123248"
            d="M10 21 25 28 22 34 14 31ZM46 21 31 28 34 34 42 31Z"
          />
          <path
            fill="#e8ffed"
            d="M14 26 21 29 19 31ZM42 26 35 29 37 31ZM20 38 28 34 36 38 28 46Z"
          />
          <path fill="#ffe198" d="M28 11 32 18 28 23 24 18Z" />
        </svg>
        {reviews.length > 0 && <i />}
      </button>
      {open && (
        <section className="pipPanel">
          <div className="row">
            <h2>Pip · {bond().form}</h2>
            <button className="ml-auto" onClick={() => O(false)}>
              Close
            </button>
          </div>
          <View kind="bot" paused={coding} />
          <p>{label}</p>
          <h3>Daily quests</h3>
          {team.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                O(false);
                openQ(p, "Daily Quest");
              }}
            >
              {p.last === date() ? "✓ " : ""}
              {p.name}
            </button>
          ))}
          <h3 className="mt-4">Due by tomorrow</h3>
          {reviews.length ? (
            reviews.slice(0, 4).map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  O(false);
                  openQ(p, "Revision");
                }}
              >
                {p.name} · {p.due}
              </button>
            ))
          ) : (
            <small>No upcoming reviews</small>
          )}
        </section>
      )}
      {celebration && (
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={"reward " + (reaction.includes("level") ? "promote" : "")}
        >
          <View kind="hero" compact fallback={<FlatAvatar />} />
          <strong>{celebration}</strong>
        </motion.section>
      )}
    </>
  );
}
export function HeroModel() {
  return (
    <>
      <View kind="hero" index={db.biome || 0} fallback={<FlatAvatar />} />
      <button className="dress" onClick={() => go("Character")}>
        <Shirt size={16} />
        Customize
      </button>
    </>
  );
}
function Spellbook() {
  const { unlocked, form, spell, wins, mastery } = bond();
  return (
    <div className="spellbook">
      <h3>Pip · {form}</h3>
      <p>
        {wins} solved · {mastery} kingdoms cleared. Pip grows at three solves,
        with each rank and with your first cleared topic.
      </p>
      <div className="spellGrid">
        {magic.map((m, i) => (
          <button
            key={m.name}
            aria-pressed={spell === i}
            disabled={!unlocked[i]}
            title={m.effect}
            onClick={() => {
              db.spell = i;
              save();
            }}
          >
            <span style={{ color: m.color }}>✦</span> {m.name}
            <small>
              {!unlocked[i] ? m.need : spell === i ? "Equipped" : "Equip"}
            </small>
          </button>
        ))}
      </div>
      <small>
        {magic[spell].effect} on a successful boss strike. Spells change the
        animation only.
      </small>
    </div>
  );
}
function Kingdom({ index }) {
  const list = db.list.filter((p) => p.topic === topics[index]);
  return (
    <div
      className="kingdom"
      style={{ "--realmHue": (169 + index * 43) % 360 } as any}
    >
      <span aria-hidden="true">{["✧", "♜", "✷", "♛", "✥"][index % 5]}</span>
      <div>
        <strong>{kingdoms[index]}</strong>
        <small>
          {topics[index]} · {list.filter(done).length} / {list.length} solved
        </small>
      </div>
    </div>
  );
}
export function Character() {
  const trophies = topics.filter((t) => battle(t).defeated);
  if (Object.values(db.badges || {}).some(Boolean)) trophies.push("Scholar");
  const current = rank();
  const [selected, select] = useState(current);
  const preview = selected !== current;
  const viewingRank = selected < levels.length;
  const pip = selected === levels.length;
  const guardian = selected - levels.length - 1;
  const title = viewingRank
    ? levels[selected]
    : pip
      ? "Pip"
      : guardians[guardian];
  const change = (i: number) => select((i + levels.length) % levels.length);
  return (
    <div className="split gallery">
      <section className={selected === 6 ? "studio moonveil" : "studio"}>
        <div className="galleryHead">
          <strong className="eyebrow">
            {preview ? "Preview" : "Your character"}
          </strong>
          {enabled() && (
            <select
              aria-label="View character"
              value={viewingRank ? "ranks" : selected}
              onChange={(e) =>
                select(e.target.value === "ranks" ? current : +e.target.value)
              }
            >
              <option value="ranks">Adventurer</option>
              <option value={levels.length}>Pip · Companion</option>
              <optgroup label="Guardians">
                {guardians.map((g, i) => (
                  <option key={g} value={levels.length + 1 + i}>
                    {g}
                  </option>
                ))}
              </optgroup>
            </select>
          )}
        </div>
        <div className="displayModel">
          <View
            kind={viewingRank ? "hero" : pip ? "bot" : "boss"}
            index={Math.max(0, guardian)}
            preview={viewingRank && preview ? selected : undefined}
            fallback={
              guardian >= 0 ? (
                <Portrait index={guardian} large />
              ) : (
                <FlatAvatar
                  preview={viewingRank && preview ? selected : undefined}
                />
              )
            }
          />
          {viewingRank && (
            <>
              <button
                className="prevLook"
                aria-label="Previous rank"
                onClick={() => change(selected - 1)}
              >
                <ChevronLeft />
              </button>
              <button
                className="nextLook"
                aria-label="Next rank"
                onClick={() => change(selected + 1)}
              >
                <ChevronRight />
              </button>
            </>
          )}
        </div>
        <div aria-live="polite">
          <h2>{preview ? title : db.name + " · " + title}</h2>
          <p>
            {viewingRank
              ? rankGear[selected] +
                (selected > current
                  ? " · Unlocks at " +
                    thresholds[selected].toLocaleString("en-US") +
                    " XP"
                  : preview
                    ? " · Unlocked"
                    : " · Equipped")
              : pip
                ? "Your dragon companion · " + bond().form
                : topics[guardian] + " · " + monsters[guardian].species}
          </p>
        </div>
        <div className="galleryHead">
          <h3>Rank previews</h3>
          <button
            className="link"
            onClick={() => select(current)}
            disabled={!preview}
          >
            {preview ? "Back to my character" : "Current look"}
          </button>
        </div>
        <div className="looks" role="group" aria-label="Preview rank">
          {levels.map((l, i) => (
            <button
              key={l}
              aria-label={"Preview " + l}
              aria-pressed={selected === i}
              onClick={() => select(i)}
              style={{ "--tone": energy[i] } as React.CSSProperties}
            >
              <FlatAvatar preview={i === current ? undefined : i} />
              <span>{l}</span>
            </button>
          ))}
        </div>
        {enabled() && (
          <small>
            {pip
              ? "Select Adventurer or a rank to return."
              : "Drag to rotate · Scroll to zoom"}
          </small>
        )}
      </section>
      <section className="wardrobe">
        <h2>Equipment</h2>
        {!preview && <Spellbook />}
        {preview && (
          <div className="previewNote">
            <strong>{title} preview</strong>
            <p>
              {viewingRank && selected > current
                ? (thresholds[selected] - score()).toLocaleString("en-US") +
                  " XP to unlock. "
                : ""}
              Your equipment stays unchanged.
            </p>
            <button onClick={() => select(current)}>Edit my character</button>
          </div>
        )}
        <fieldset disabled={preview}>
          {Object.entries({
            scarf: "Scarf",
            suit: "Outfit",
            dye: "Energy",
          }).map(([key, title]) => (
            <div key={key}>
              <label>{title}</label>
              <div className="row flex-wrap">
                {[
                  "#ff385e",
                  "#465886",
                  "#18bda9",
                  "#62eaff",
                  "#e6ad43",
                  "#be80ff",
                ].map((color, i) => (
                  <button
                    aria-label={title + " " + color}
                    key={color}
                    style={{
                      background: color,
                      color: "#0a1438",
                      width: 36,
                      height: 36,
                    }}
                    disabled={i > rank() + 2}
                    onClick={() => {
                      db[key] = color;
                      save();
                    }}
                  >
                    {db[key] === color ? "✓" : i > rank() + 2 ? "🔒" : ""}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <label>
            Weapon{" "}
            <select
              value={
                db.weapon === false ? "Hidden" : db.blade || "Training sword"
              }
              onChange={(e) => {
                db.weapon = e.target.value !== "Hidden";
                db.blade = trophies.includes(e.target.value)
                  ? e.target.value
                  : "";
                save();
              }}
            >
              {["Training sword", "Hidden", ...trophies].map((t) => (
                <option key={t} value={t}>
                  {t}
                  {trophies.includes(t) ? " blade" : ""}
                </option>
              ))}
            </select>
          </label>
          <label>
            Mastery accessory{" "}
            <select
              value={db.sigil || ""}
              onChange={(e) => {
                db.sigil = e.target.value;
                save();
              }}
            >
              <option value="">None</option>
              {masteredTopics().map((t) => (
                <option value={t} key={t}>
                  {t} sigil
                </option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={db.aura !== false}
              onChange={() => {
                db.aura = db.aura === false;
                save();
              }}
            />{" "}
            Energy aura
          </label>
          <small>
            Defeat a boss to collect its blade. Complete every checkpoint in a
            topic to earn its sigil.
          </small>
          <button
            onClick={() => {
              for (let k of [
                "sigil",
                "dye",
                "scarf",
                "suit",
                "weapon",
                "blade",
                "aura",
              ])
                delete db[k];
              save();
            }}
          >
            Equip rank defaults
          </button>
        </fieldset>
      </section>
    </div>
  );
}
export function Boss({ topic, compact = false, paused = false }) {
  const { name, hp, stages, defeated } = battle(topic);
  const [cast, fire] = useState(0);
  useEffect(() => fire(0), [topic]);
  useEffect(() => {
    if (compact && reaction.includes("strike") && active?.topic === topic)
      fire(performance.now());
  }, [reaction, topic, compact]);
  useEffect(() => {
    if (!cast) return;
    const timer = setTimeout(() => fire(0), 1700);
    return () => clearTimeout(timer);
  }, [cast]);
  if (!stages.length) return null;
  return (
    <section className={"fight " + (compact ? "mini" : "")}>
      <View
        kind="boss"
        index={topics.indexOf(topic)}
        paused={paused}
        cast={cast}
        defeated={defeated}
        compact={compact}
        fallback={<Portrait index={topics.indexOf(topic)} large />}
      />
      <div className="min-w-0">
        <span className="eyebrow">
          {topic} · {defeated ? "Defeated" : hp + " / 100 HP"}
        </span>
        <h2>{name}</h2>
        {!compact && (
          <div className="guardianSpecies">
            {kingdoms[topics.indexOf(topic)]} ·{" "}
            {monsters[topics.indexOf(topic)].species}
          </div>
        )}
        <div className="track my-3">
          <div
            style={{
              width: hp + "%",
              background: "linear-gradient(90deg,#9c55ff,#ff607e)",
            }}
          />
        </div>
        {!compact && (
          <small>
            Two strikes of 25 HP and a 50 HP follow-up. Defeat the guardian to
            earn 25 XP and its blade.
          </small>
        )}
        <div className="row flex-wrap mt-3">
          {!compact &&
            enabled() &&
            !db.reduce &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches && (
              <button
                className="spellCast"
                disabled={!!cast}
                onClick={() => fire(performance.now())}
              >
                ✦ Preview {magic[bond().spell].name}
              </button>
            )}
          {stages.map((p, i) => (
            <button
              key={p.id}
              disabled={paused || (compact && p === active)}
              className={done(p) ? "selected" : ""}
              title={p.name}
              onClick={() => {
                db.bossIndex = topics.indexOf(topic);
                openQ(p, "Boss Battle");
              }}
            >
              {done(p) && "✓ "}
              {compact ? (i === 2 ? "Special" : "Strike " + (i + 1)) : p.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
function TopicPicker({ index, choose }) {
  return (
    <div className="row flex-wrap">
      <button
        aria-label="Previous topic"
        onClick={() => choose((index + 39) % 40)}
      >
        <ChevronLeft size={18} />
      </button>
      <select
        aria-label="Topic"
        value={index}
        onChange={(e) => choose(+e.target.value)}
      >
        {topics.map((t, j) => (
          <option key={t} value={j}>
            {t}
          </option>
        ))}
      </select>
      <button aria-label="Next topic" onClick={() => choose((index + 1) % 40)}>
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
export function Arena() {
  let [index, I] = useState(db.bossIndex ?? db.biome ?? 0);
  function change(i) {
    I(i);
    db.bossIndex = i;
    save();
  }
  return (
    <>
      <TopicPicker index={index} choose={change} />
      <Boss topic={topics[index]} />
      <div className="cards">
        {topics.map((t, i) => (
          <button
            key={t}
            className="mode monsterCard"
            aria-pressed={i === index}
            style={{ "--accent": monsters[i].glow } as React.CSSProperties}
            onClick={() => {
              change(i);
              window.scrollTo(0, 0);
            }}
          >
            <Portrait index={i} />
            <span>
              {guardians[i]}
              <small>
                {t} ·{" "}
                <span className="whitespace-nowrap">{battle(t).hp} HP</span>
              </small>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
export function AtlasPanel({ enter }) {
  const [index, I] = useState(db.biome || 0),
    [islands, toggle] = useState(false);
  function choose(i) {
    I(i);
    db.biome = i;
    save();
  }
  return (
    <section className="atlas">
      <div className="row flex-wrap">
        <TopicPicker index={index} choose={choose} />
        {enabled() && (
          <button className="ml-auto" onClick={() => toggle(!islands)}>
            {islands ? "Valley map" : "3D islands"}
          </button>
        )}
      </div>
      <Kingdom index={index} />
      {islands && enabled() ? (
        <>
          <View
            kind="map"
            index={index}
            select={(i) => (i === index ? enter(topics[i]) : choose(i))}
          />
          <button className="primary" onClick={() => enter(topics[index])}>
            Enter topic →
          </button>
        </>
      ) : (
        <Valley index={index} choose={choose} enter={enter} />
      )}
      <small>
        {islands
          ? "Drag to orbit. Scroll to zoom."
          : "Select a landmark to see its topics. Zoom in and drag to explore."}
      </small>
    </section>
  );
}
