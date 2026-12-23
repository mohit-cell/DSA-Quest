import { badgeNames } from "./lab/badges";
import { battle } from "./store";
import { GraphicOptions, Boss, AtlasPanel } from "./RPG";
import React, { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  YAxis,
} from "recharts";
import { Castle, Medal, Lock, ChevronDown, Plus } from "lucide-react";
import {
  db,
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
  difficulty,
  toast,
  make,
  recommend,
  clock,
  flush,
} from "./store";
import { ProblemRow, progress, Avatar, streak } from "./main";
const pct = (a, b) => Math.round((100 * a) / (b || 1));
const group = (r) => db.list.filter((p) => region(p) == r);
function download() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(db)], { type: "application/json" }),
  );
  a.download = "Quest-" + date() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
async function upload(file) {
  if (!file) return;
  try {
    let rows;
    if (file.name.endsWith(".json")) {
      rows = JSON.parse(await file.text());
      if (
        rows.list &&
        rows.daily &&
        rows.bonuses &&
        Array.isArray(rows.log) &&
        rows.list.length &&
        rows.list.every((p) => typeof p.name == "string" && p.id)
      ) {
        if (confirm("Replace local progress with this backup?")) {
          Object.assign(db, rows);
          if (await flush()) location.reload();
        }
        return;
      }
    } else {
      const X = await import("xlsx"),
        book = X.read(await file.arrayBuffer()),
        sheet = book.Sheets.Questions || book.Sheets[book.SheetNames[0]];
      let raw: any[] = X.utils.sheet_to_json(sheet, { header: 1 }),
        i = raw.findIndex((r) =>
          r.some((x) => /^(name|title|problem|problem \/ follow-up)$/i.test(x)),
        );
      if (i < 0) throw Error("Missing Name column");
      rows = X.utils.sheet_to_json(sheet, { range: i }).map((r: any, j) => ({
        ...r,
        url: sheet["G" + (i + j + 2)]?.l?.Target || r.URL || r.url || r.Link,
      }));
    }
    let n = 0;
    for (let row of rows) {
      let name = String(
        row.Name ||
          row.name ||
          row.Title ||
          row.title ||
          row.Problem ||
          row["Problem / follow-up"] ||
          "",
      ).trim();
      let topic = row.topic || row.Topic || "Personal",
        url = row.url || row.link || "";
      if (
        !name ||
        db.list.some(
          (p) =>
            p.name.toLowerCase() == name.toLowerCase() &&
            (p.topic == topic || p.url == url || !url),
        )
      )
        continue;
      db.list.push(
        make({
          id: crypto.randomUUID(),
          name,
          topic: String(topic),
          diff: row.Difficulty || row.diff || row.difficulty || "Custom",
          url,
          body: row.body || row.Description || "",
          notes: row.notes || row.Notes || "",
          kind: row.Type || "Main",
        }),
      );
      n++;
    }
    save();
    toast(n + " imported · " + (rows.length - n) + " duplicates or empty");
  } catch (e) {
    toast("Import failed · " + String(e));
  }
}
export function SettingsPanel() {
  return (
    <section>
      <div className="row">
        <Avatar />
        <input
          aria-label="Player name"
          value={db.name}
          onChange={(e) => {
            db.name = e.target.value;
            save();
          }}
        />
      </div>
      <p>Unlock avatar colors at 10, 25, 50, 100, 250 and 500 solves.</p>
      {[0, 10, 25, 50, 100, 250, 500].map((n, i) => (
        <button
          key={i}
          style={{ color: "hsl(" + (170 + i * 50) + " 78% 60%)" }}
          disabled={db.list.filter(done).length < n}
          onClick={() => {
            db.color = i * 50;
            save();
          }}
        >
          ◆ {n}
        </button>
      ))}
      {Object.entries({
        sound: "Sound effects",
        light: "Light theme",
        reduce: "Reduce motion",
      }).map(([k, s]) => (
        <label key={k}>
          <input
            type="checkbox"
            checked={!!db[k]}
            onChange={() => {
              db[k] = !db[k];
              save();
            }}
          />{" "}
          {s}
        </label>
      ))}
      <GraphicOptions />
      <h2 className="mt-5">Local data</h2>
      <p>
        Progress stays in this browser. Export before switching browsers or
        clearing site data.
      </p>
      <div className="row flex-wrap">
        <button onClick={download}>Export JSON backup</button>
        {navigator.storage?.persist && (
          <button
            onClick={async () => {
              try {
                const granted = await navigator.storage.persist();
                toast(
                  granted
                    ? "Persistent storage enabled"
                    : "Browser kept standard storage. Your progress still saves locally.",
                );
              } catch {
                toast("Persistent storage is unavailable in this browser.");
              }
            }}
          >
            Request persistent storage
          </button>
        )}
      </div>
      <label>
        Restore backup or import problems · CSV, XLSX, JSON
        <input
          type="file"
          accept=".json,.csv,.xlsx,.xls"
          onChange={(e) => upload(e.target.files[0])}
        />
      </label>
      <p>
        Use Name, Topic, Difficulty, URL and Description columns. Only open
        trusted files and run trusted Python.
      </p>
      <h3>Shortcuts</h3>
      <p>
        ⌘ / Ctrl + K opens Problems. ⌘ / Ctrl + Enter runs code. Add Shift to
        submit.
      </p>
    </section>
  );
}
export function Library() {
  let [q, Q] = useState(""),
    [topic, T] = useState("All topics"),
    [diff, D] = useState("Difficulty"),
    [filter, F] = useState("All statuses"),
    [order, O] = useState("Tracker order"),
    [view, V] = useState("Table"),
    [count, C] = useState(50);
  if (view === "Adventure")
    return (
      <>
        <button onClick={() => V("Table")}>Table</button>
        <World />
      </>
    );
  let list = db.list.filter(
    (p) =>
      (topic == "All topics" || p.topic == topic) &&
      (diff == "Difficulty" || p.diff == diff) &&
      (filter == "All statuses" ||
        p.status == filter ||
        {
          Overdue: due(p),
          Unsolved: !done(p),
          Favorites: p.favorite,
          Bookmarks: p.bookmark,
          "Recently attempted": p.recent,
          "Local tests": details(p).tests?.length,
          "Follow-up": p.kind == "Follow-up",
        }[filter]) &&
      [p.name, p.id, p.Collection, p.topic]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  list.sort((a, b) =>
    filter == "Recently attempted"
      ? b.recent - a.recent
      : order == "Difficulty"
        ? difficulty(a) - difficulty(b)
        : order == "Tracker order"
          ? 0
          : String(a[order] || "zzz").localeCompare(b[order] || "zzz"),
  );
  function select(v, set, l) {
    return (
      <select aria-label={l[0]} value={v} onChange={(e) => set(e.target.value)}>
        {l.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
    );
  }
  return (
    <>
      <div className="row flex-wrap mb-4">
        <input
          autoFocus
          placeholder="Find a problem or collection"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        {select(topic, T, [
          "All topics",
          ...new Set(db.list.map((p) => p.topic)),
        ])}
        {select(diff, D, ["Difficulty", "Easy", "Medium", "Hard", "Custom"])}
        {select(filter, F, [
          "All statuses",
          "Not Started",
          "Attempted",
          "Solved",
          "Needs Revision",
          "Mastered",
          "Favorites",
          "Bookmarks",
          "Recently attempted",
          "Local tests",
          "Unsolved",
          "Overdue",
          "Follow-up",
        ])}
        {select(order, O, [
          "Tracker order",
          "Difficulty",
          "status",
          "topic",
          "due",
        ])}
        {select(view, V, ["Table", "Cards", "Adventure"])}
      </div>
      <details>
        <summary>Add problem</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            let row = Object.fromEntries(new FormData(e.currentTarget));
            upload(new File([JSON.stringify([row])], "add.json"));
            e.currentTarget.reset();
          }}
        >
          {["Name", "Topic", "URL", "Description"].map((n) => (
            <input key={n} name={n} required={n == "Name"} placeholder={n} />
          ))}
          <select name="Difficulty">
            {["Easy", "Medium", "Hard", "Custom"].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <button>Add</button>
        </form>
      </details>
      <p>{list.length} problems · Manage imports and backups in Settings</p>
      {view == "Table" ? (
        <section className="overflow-auto">
          <table>
            <thead>
              <tr>
                {[
                  "ID",
                  "Problem",
                  "Topic",
                  "Difficulty",
                  "Status",
                  "Review",
                ].map((s) => (
                  <th key={s}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.slice(0, count).map((p) => (
                <tr key={p.id} onClick={() => openQ(p)}>
                  <td>{p.id.slice(0, 7)}</td>
                  <td>
                    <button className="bare text-left">{p.name}</button>
                  </td>
                  <td>{p.topic}</td>
                  <td className={p.diff}>{p.diff}</td>
                  <td>{p.status}</td>
                  <td>{p.due || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <div className="cards">
          {list.slice(0, count).map((p) => (
            <section key={p.id}>
              <ProblemRow p={p} />
            </section>
          ))}
        </div>
      )}
      {list.length > count && (
        <button onClick={() => C(count + 100)}>Show more</button>
      )}
    </>
  );
}
export function World() {
  let [current, R] = useState(""),
    list = group(current).sort((a, b) => difficulty(a) - difficulty(b));
  let [selected, enter] = useState("");
  if (selected)
    return (
      <>
        <button onClick={() => enter("")}>← All regions</button>
        <Boss topic={selected} />
        <section>
          <h2>{selected}</h2>
          {db.list
            .filter((p) => p.topic === selected)
            .map((p) => (
              <ProblemRow key={p.id} p={p} />
            ))}
        </section>
      </>
    );
  if (current) {
    return (
      <section>
        <button onClick={() => R("")}>← All regions</button>
        <h2 className="my-4">{current}</h2>
        {progress(list.filter(done).length, list.length)}
        <div className="row flex-wrap my-4">
          {[...new Set<string>(list.map((p) => p.topic))].map((t) => (
            <button key={t} onClick={() => enter(t)}>
              Boss · {t}
            </button>
          ))}
        </div>
        {list.map((p) => (
          <ProblemRow key={p.id} p={p} />
        ))}
      </section>
    );
  }
  return (
    <>
      <AtlasPanel enter={enter} />
      <p>
        Follow the suggested paths or enter any region. Complete a region to
        earn its crest.
      </p>
      {[[0], [1, 2, 3, 5], [4, 6, 9], [7, 8, 10], [11, 12, 13]].map(
        (row, i) => (
          <div key={i}>
            {i > 0 && <div className="text-center mint text-2xl">↓</div>}
            <div className="row justify-center flex-wrap">
              {row.map((j) => {
                let r = regions[j],
                  l = group(r),
                  n = l.filter(done).length;
                return (
                  <button
                    key={j}
                    className="region"
                    style={
                      {
                        "--accent": "hsl(" + (165 + j * 31) + " 75% 67%)",
                      } as any
                    }
                    onClick={() => R(r)}
                  >
                    <Castle />
                    <h3>{r}</h3>
                    <small>
                      {n} / {l.length} checkpoints
                    </small>
                    {progress(n, l.length)}
                    <small>
                      From{" "}
                      {
                        [
                          "Start",
                          "Arrays",
                          "Arrays",
                          "Arrays",
                          "Linked lists",
                          "Arrays",
                          "Stacks",
                          "Trees",
                          "Strings",
                          "Trees",
                          "Trees",
                          "Sorting",
                          "Recursion",
                          "Hashing",
                        ][j]
                      }
                    </small>
                  </button>
                );
              })}
            </div>
          </div>
        ),
      )}
    </>
  );
}
export function Review() {
  let l = db.list
    .filter((p) => p.due)
    .sort((a, b) => a.due.localeCompare(b.due));
  return (
    <>
      <section>
        <h2>Revision calendar</h2>
        <p>
          Reviews progress through 1, 3, 7, 14 and 30 days. Hints shorten the
          interval. Mastery advances an extra step.
        </p>
        {!l.length && "Rate a solved problem to schedule its first review."}
        {[...new Set(l.map((p) => p.due))].map((d: string) => (
          <div key={d}>
            <h3 className="mint">
              {d} {d < date() ? "· Overdue" : d == date() ? "· Today" : ""}
            </h3>
            {l
              .filter((p) => p.due == d)
              .map((p) => (
                <ProblemRow key={p.id} p={p} m="Revision" />
              ))}
          </div>
        ))}
      </section>
      <section className="mt-4">
        <h2>Recommended practice</h2>
        <p>
          Due reviews, previous mistakes and less practiced topics come first.
        </p>
        {recommend()
          .slice(0, 4)
          .map((p) => (
            <ProblemRow key={p.id} p={p} m="Revision" />
          ))}
      </section>
      <section className="mt-4">
        <h2>Mistake journal</h2>
        <p>Add observations in each problem’s Journal.</p>
        {db.list
          .filter((p) =>
            [
              "mistake",
              "Missed edge cases",
              "Time complexity mistakes",
              "Python mistakes",
              "Missed patterns",
              "Observations",
              "Lessons learned",
            ].some((f) => p[f]),
          )
          .map((p) => (
            <ProblemRow key={p.id} p={p} />
          ))}
      </section>
    </>
  );
}
export function Achievements() {
  let n = db.list.filter(done).length;
  return (
    <div className="cards">
      {[
        ...[10, 25, 50, 100, 250, 500].map((k) => [
          k + " solved · avatar tint",
          n >= k,
        ]),
        ...badgeNames.map((name, i) => [name, db.badges?.[i]]),
        ...topics.map((t) => [t + " blade", battle(t).defeated]),
        ["Boss slayer", db.list.some((p) => p.boss)],
        ["On fire · 7 days", streak() >= 7],
        ...regions.map((r) => [r + " crest", group(r).every(done)]),
        ...topics.map((t) => [
          t + " mastery",
          db.list.filter((p) => p.topic === t).every(done),
        ]),
      ].map(([s, yes]) => (
        <section key={s} className="row">
          {yes ? <Medal className="gold" /> : <Lock size={16} />} {s}
        </section>
      ))}
    </div>
  );
}
export function Analytics() {
  let all = db.list,
    l = all.filter(done),
    wins = db.log.filter((e) => e.win),
    attempts = db.log.filter((e) => !e.status.startsWith("Run")),
    first = attempts.filter(
      (e, i) => attempts.findLastIndex((a) => a.id == e.id) == i,
    );
  let names = [...new Set<string>(all.map((p) => p.topic))],
    stats = names
      .map((t) => {
        let a = all.filter((p) => p.topic === t);
        return { t, n: a.filter(done).length, total: a.length };
      })
      .sort((a, b) => b.n / b.total - a.n / a.total);
  let readiness = Math.round(
    (pct(l.length, all.length) +
      pct(l.filter((p) => p.independent).length, all.length) +
      pct(l.filter((p) => p.status == "Mastered").length, all.length)) /
      3,
  );
  return (
    <>
      <div className="cards">
        {Object.entries({
          Solved: l.length,
          Remaining: all.length - l.length,
          Independent: l.filter((p) => p.independent).length,
          "First try": first.length
            ? pct(first.filter((e) => e.win).length, first.length) + "%"
            : "—",
          "Used hints": all.filter((p) => p.hint || p.usedHint).length,
          Reviews: wins.filter((e) => e.revision).length,
          "Practice time": clock(
            [...all, db.sandbox].reduce((s, p) => s + (p.seconds || 0), 0),
          ),
          "Day streak": streak(),
          Readiness: readiness + "%",
        }).map(([s, n]) => (
          <section key={s}>
            <small>{s}</small>
            <h2>{n}</h2>
          </section>
        ))}
      </div>
      <section className="mt-4 row">
        <div
          className="ring"
          style={{
            background:
              "conic-gradient(var(--mint) " + readiness + "%,var(--edge) 0)",
          }}
        >
          <b>{readiness}%</b>
        </div>
        <p>
          Readiness averages solved, independent and mastered percentages of the
          bank. Timings use recorded sessions.
        </p>
      </section>
      <section>
        <h2>Activity · last 140 days</h2>
        <div className="heat">
          {Array.from({ length: 140 }, (_, i) => {
            let d = date(i - 139),
              n = db.log.filter((e) => e.date === d).length;
            return (
              <div
                key={d}
                title={d + " · " + n + " runs"}
                style={{
                  background: n
                    ? "rgba(48,238,184," + Math.min(1, 0.35 + n * 0.1) + ")"
                    : "var(--edge)",
                }}
              />
            );
          })}
        </div>
        <div className="split">
          {[7, 30].map((n) => (
            <div className="min-w-0" key={n}>
              Completed · {n} days
              <ResponsiveContainer width="100%" height={150}>
                <BarChart
                  data={Array.from({ length: n }, (_, i) => ({
                    day: date(i + 1 - n).slice(5),
                    solves: wins.filter((e) => e.date == date(i + 1 - n))
                      .length,
                  }))}
                >
                  <XAxis dataKey="day" fontSize={10} />
                  <YAxis allowDecimals={false} width={25} />
                  <Tooltip />
                  <Bar dataKey="solves" fill="#37efc0" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ))}
        </div>
        {["Easy", "Medium", "Hard", "Custom"].map((d) => {
          let a = all.filter((p) => p.diff == d),
            times = wins
              .filter((e) => e.elapsed != null && a.some((p) => p.id == e.id))
              .map((e) => e.elapsed);
          return (
            <div key={d}>
              <p>
                {d} · {pct(a.filter(done).length, a.length)}% ·{" "}
                {times.length
                  ? "Best " +
                    clock(Math.min(...times)) +
                    " · Average " +
                    clock(
                      Math.round(
                        times.reduce((s, x) => s + x, 0) / times.length,
                      ),
                    )
                  : "No timed solves"}
              </p>
              {progress(a.filter(done).length, a.length)}
            </div>
          );
        })}
        <h2 className="mt-5">Topic mastery</h2>
        <p>
          Strongest · {stats[0].t}　Lowest coverage · {stats.at(-1).t}
        </p>
        {stats.map((s) => (
          <div key={s.t}>
            <p>
              {s.t}　{s.n}/{s.total}
            </p>
            {progress(s.n, s.total)}
          </div>
        ))}
      </section>
    </>
  );
}
