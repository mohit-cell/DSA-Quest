import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  RotateCcw,
  FlaskConical,
  Lightbulb,
  Undo2,
} from "lucide-react";
import { db } from "./store";
import { Editor } from "./Workspace";
import { guide } from "./lab/guide";
import { lessons } from "./lab/catalog";
import { cost } from "./lab/cost";
import { Diagram, Cells, Network } from "./lab/diagram";
import { BitBoard, Challenges, pairs, compareCode } from "./lab/extras";
import { enabled } from "./RPG";
import helper from "./lab/structures.py?raw";
import script from "./lab/runtime.py?raw";
import "./lab/lab.css";
function usePython() {
  const worker = useRef<Worker>(null),
    timer = useRef<any>(null);
  const [busy, B] = useState(false),
    [result, R] = useState<any>(null);
  function stop() {
    clearTimeout(timer.current);
    worker.current?.terminate();
    worker.current = null;
    B(false);
  }
  useEffect(() => () => stop(), []);
  function run(code, kind, callback, bench = false) {
    if (busy) return;
    const w = (worker.current ??= new Worker("/lab-worker.js"));
    B(true);
    function abort(message) {
      stop();
      R({ error: message, frames: [] });
    }
    timer.current = setTimeout(() => abort("Python startup timed out."), 30000);
    w.onerror = (e) => abort(e.message);
    w.onmessage = ({ data }) => {
      clearTimeout(timer.current);
      if (data.start) {
        timer.current = setTimeout(
          () => abort("Time limit exceeded · 5 seconds"),
          5000,
        );
        return;
      }
      B(false);
      R(data);
      callback(data);
    };
    w.postMessage({ script, request: { code, kind, helper, bench } });
  }
  return { busy, stop, run, result };
}
function useTimeline() {
  const [i, I] = useState(0),
    [play, P] = useState(false),
    [speed, S] = useState(450),
    [len, L] = useState(0);
  function jump(x) {
    P(false);
    I(x);
  }
  function load(n, start = n - 1, auto = false) {
    L(n);
    I(Math.max(0, start));
    P(
      auto &&
        !db.reduce &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }
  useEffect(() => {
    if (!play) return;
    if (i >= len - 1) {
      P(false);
      return;
    }
    const id = setTimeout(() => I(i + 1), speed);
    return () => clearTimeout(id);
  }, [play, i, len, speed]);
  const controls = len > 0 && (
    <div className="labPlay">
      <div className="row flex-wrap">
        <button aria-label="Reset playback" onClick={() => jump(0)}>
          <RotateCcw size={15} />
        </button>
        <button
          aria-label="Previous snapshot"
          disabled={!i}
          onClick={() => jump(i - 1)}
        >
          <SkipBack size={15} />
        </button>
        <button
          className="primary"
          onClick={() => {
            if (i >= len - 1) I(0);
            P(!play);
          }}
        >
          {play ? <Pause size={16} /> : <Play size={16} />}
          {play ? "Pause" : "Play"}
        </button>
        <button
          aria-label="Next snapshot"
          disabled={i >= len - 1}
          onClick={() => jump(i + 1)}
        >
          <SkipForward size={15} />
        </button>
        <select
          aria-label="Playback speed"
          value={speed}
          onChange={(e) => S(+e.target.value)}
        >
          {[1200, 900, 450, 225, 90].map((n, j) => (
            <option key={n} value={n}>
              {["0.375×", "0.5×", "1×", "2×", "5×"][j]}
            </option>
          ))}
        </select>
        <small>
          {i + 1} / {len}
        </small>
      </div>
      <input
        type="range"
        min="0"
        max={len - 1}
        value={i}
        aria-label="Timeline"
        onChange={(e) => jump(+e.target.value)}
      />
    </div>
  );
  return { i, load, controls, jump };
}
function Arena() {
  let [which, Q] = useState(0),
    [n, N] = useState(20);
  const { run, busy, stop, result } = usePython(),
    { controls, i, load } = useTimeline();
  const pair = pairs[which],
    code = compareCode(pair, n);
  return (
    <section>
      <h2>Comparison arena</h2>
      <p>
        Run identical workloads side by side. Timings include Python dispatch
        and exclude snapshot capture. Shallow bytes exclude referenced children.
        Tiny measurements may round to zero. Diagrams show up to 12 values and
        runs stop at 32 operations.
      </p>
      <div className="row flex-wrap">
        <select
          disabled={busy}
          value={which}
          onChange={(e) => {
            Q(+e.target.value);
            load(0);
          }}
        >
          {pairs.map(([name], i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
        <label>
          Input size{" "}
          <input
            disabled={busy}
            type="number"
            min="1"
            max="256"
            value={n}
            onChange={(e) => {
              N(Math.min(256, Math.max(1, +e.target.value)));
              load(0);
            }}
          />
        </label>
        <button
          className="primary"
          onClick={
            busy
              ? stop
              : () =>
                  run(
                    code,
                    "Comparison",
                    (d) => load(d.bench?.[0]?.length || 0, 0, true),
                    true,
                  )
          }
        >
          {busy ? "Stop" : "Compare"}
        </button>
      </div>
      {result?.error && <pre>{result.error}</pre>}
      {controls}
      <div className="versus">
        {[0, 1].map((j) => {
          let entry = controls && result?.bench?.[j]?.[i];
          return (
            <section key={j}>
              <h2>{pair[1 + j]}</h2>
              <p>{pair[7 + j]} · per operation</p>
              <code>{pair[5 + j]}</code>
              {entry && (
                <>
                  <div className="meter">
                    <i
                      style={{
                        width: (100 * (i + 1)) / result.bench[j].length + "%",
                      }}
                    />
                  </div>
                  {entry[3].nodes ? (
                    <Network nodes={entry[3].nodes} edges={entry[3].edges} />
                  ) : (
                    <Cells
                      cells={entry[3].cells}
                      prev={result.bench[j][i - 1]?.[3].cells || []}
                      active={[0]}
                    />
                  )}
                  <pre>{JSON.stringify(entry[2])}</pre>
                  <div className="metrics row flex-wrap">
                    <span>{i + 1} operations</span>
                    <span>
                      {entry[0] === 0
                        ? "Below timer resolution"
                        : entry[0] + " ms"}
                    </span>
                    <span>{entry[1]} bytes</span>
                  </div>
                </>
              )}
            </section>
          );
        })}
      </div>
      <details>
        <summary>Python benchmark</summary>
        <pre>{code}</pre>
      </details>
    </section>
  );
}
function GraphEditor({ edit, busy, directed }) {
  const [u, U] = useState(0),
    [v, V] = useState(6),
    [w, W] = useState(2);
  const commands = {
    "Add vertex": "a.g.setdefault(" + v + ", {})",
    "Remove vertex": "a.delete(" + v + ")",
    "Set edge": "a.edge(" + u + ", " + v + ", " + w + ")",
    "Remove edge": "a.remove(" + u + ", " + v + ")",
    [directed ? "Make undirected" : "Make directed"]: directed
      ? "a = Graph(a.g, a.edges(), False)"
      : "a = Graph(a.g, [(x,y,w) for x,y,w in a.edges() if x<=y], True)",
  };
  return (
    <details open className="graphEditor">
      <summary>Graph editor · {directed ? "Directed" : "Undirected"}</summary>
      <div className="row flex-wrap">
        <label>
          From
          <input
            type="number"
            value={u}
            onChange={(e) => U(Math.trunc(+e.target.value))}
          />
        </label>
        <label>
          Vertex / to
          <input
            type="number"
            value={v}
            onChange={(e) => V(Math.trunc(+e.target.value))}
          />
        </label>
        <label>
          Weight
          <input type="number" value={w} onChange={(e) => W(+e.target.value)} />
        </label>
      </div>
      <div className="row flex-wrap">
        {Object.entries(commands).map(([name, source]) => (
          <button key={name} disabled={busy} onClick={() => edit(source, name)}>
            {name}
          </button>
        ))}
      </div>
      <small>
        Vertex actions use the second field. Converting to directed keeps the
        lower-to-higher direction. Edits append to the end of your program.
      </small>
    </details>
  );
}
function Experiment({ lesson: l }) {
  const { kind, ops } = l;
  const [code, C] = useState(l.code),
    [op, O] = useState(Object.keys(ops)[0]),
    [cmd, D] = useState(ops[op]),
    [history, H] = useState([]),
    [last, T] = useState(""),
    [sent, E] = useState(""),
    [mode3, M] = useState(false);
  const { run, busy, stop, result } = usePython(),
    { i, load, controls, jump } = useTimeline();
  const frames = result?.frames || [],
    f = frames[i],
    valid = sent === code;
  function execute(source, operation = "", from = 0) {
    C(source);
    E(source);
    T(operation);
    jump(0);
    run(source, kind, (d) => {
      const a = d.frames || [],
        start = from ? a.findIndex((s) => s.line >= from) : -1;
      const animate =
        start >= 0 &&
        !d.error &&
        !db.reduce &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches;
      load(a.length, animate ? Math.max(0, start - 1) : a.length - 1, animate);
    });
  }
  useEffect(() => {
    execute(l.code);
  }, []);
  function apply(operationCode = cmd, operation = op) {
    const prefix = code.trimEnd();
    H([...history, { code, op, cmd }]);
    execute(
      prefix + "\n" + operationCode,
      operation,
      prefix.split("\n").length + 1,
    );
  }
  function undo() {
    const h = history.at(-1);
    H(history.slice(0, -1));
    O(h.op);
    D(h.cmd);
    execute(h.code);
  }
  const c = cost(kind, last || op);
  const line = f?.line || 0;
  return (
    <>
      <section className="labIntro">
        <div className="row flex-wrap">
          <strong className="eyebrow">{l.group}</strong>
          <h2>{kind}</h2>
          <small className="ml-auto">Local Python 3</small>
        </div>
        <p>{l.note}</p>
        <div className="opbar">
          <select
            aria-label="Operation"
            value={op}
            onChange={(e) => {
              O(e.target.value);
              D(ops[e.target.value]);
              T("");
            }}
          >
            {Object.keys(ops).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <textarea
            aria-label="Operation code"
            value={cmd}
            rows={Math.min(5, cmd.split("\n").length)}
            spellCheck={false}
            onChange={(e) => D(e.target.value)}
          />
          <button
            className="primary"
            disabled={busy || !cmd.trim()}
            onClick={() => apply()}
          >
            Apply
          </button>
          <button
            disabled={busy || !history.length}
            onClick={undo}
            aria-label="Undo operation"
          >
            <Undo2 size={16} />
          </button>
          <button
            disabled={busy}
            onClick={() => {
              H([]);
              execute(l.code);
            }}
          >
            Reset example
          </button>
        </div>
        <div className="operationGuide" role="status" aria-atomic="true">
          <Lightbulb size={17} aria-hidden="true" />
          <div>
            <strong>
              {cmd !== ops[op] ? "Preset · " : ""}
              {op}
            </strong>{" "}
            {guide[kind][op]}
          </div>
        </div>
      </section>
      <div className="labGrid">
        <section className="displayLab">
          <div className="row flex-wrap">
            <h3>Live state</h3>
            {enabled() &&
              [
                "List",
                "Tuple",
                "Deque",
                "Stack",
                "Queue",
                "Graph",
                "String",
                "Recursion",
                "Set",
                "Frozenset",
              ].includes(kind) && (
                <button className="ml-auto" onClick={() => M(!mode3)}>
                  {mode3 ? "2D" : "3D"}
                </button>
              )}
          </div>
          {kind === "Graph" && (
            <GraphEditor
              busy={busy}
              edit={apply}
              directed={frames.at(-1)?.directed}
            />
          )}
          {kind === "Bits" && <BitBoard onCode={C} />}
          {busy && <p>Executing in local Python…</p>}
          {!valid && (
            <p>Showing the previous run. Run your edited code to refresh.</p>
          )}
          {result?.error && <pre className="Hard">{result.error}</pre>}
          {f && (
            <>
              <div className="currentStep">
                {line ? "L" + line + "　" : ""}
                {f.action}
              </div>
              {controls}
              <Diagram
                f={f}
                kind={kind}
                prev={frames[i - 1]}
                mode3={mode3}
                code={sent}
              />
              <details>
                <summary>Variables & call stack</summary>
                <pre>{JSON.stringify(f.variables, null, 2)}</pre>
                {f.stack.map((s, j) => (
                  <pre key={j}>
                    {s.name} · {s.line} {JSON.stringify(s.local)}
                  </pre>
                ))}
              </details>
              <details>
                <summary>
                  History · {frames.length} snapshots
                  {frames.length === 420 ? " (limit reached)" : ""}
                </summary>
                <div className="labHistory">
                  {frames.map((s, j) => (
                    <button
                      key={j}
                      className={j === i ? "selected" : ""}
                      onClick={() => jump(j)}
                    >
                      {j + 1} · {s.action}
                    </button>
                  ))}
                </div>
              </details>
            </>
          )}
          <small>
            Use a as your main variable. Up to 420 snapshots · diagrams show the
            first 64 slots. Step counts reflect trace events.
          </small>
        </section>
        <section>
          <div className="row mb-3">
            <h3>Python 3</h3>
            <button
              className="primary ml-auto"
              onClick={busy ? stop : () => execute(code)}
            >
              {busy ? "Stop" : "Run code"}
            </button>
          </div>
          <Editor
            value={code}
            change={C}
            light={db.light}
            line={valid ? line : 0}
          />
          <h3 className="mt-3">Console</h3>
          <pre>
            {f?.output ||
              (!f ? result?.output : "") ||
              "No output at this step"}
          </pre>
          <small>
            {result?.ms != null ? result.ms + " ms including tracing" : ""}
          </small>
          <details>
            <summary>Python structure implementations</summary>
            <pre>{helper}</pre>
          </details>
        </section>
      </div>
      <section className="mt-4">
        <h3>Complexity · {last || op}</h3>
        <p>
          Reference cost for the preset operation, excluding tracing and custom
          edits. {c.why}
        </p>
        <div className="metrics row flex-wrap">
          {Object.entries(c)
            .filter(([k]) => k !== "why")
            .map(([k, v]) => (
              <span key={k}>
                {k} <b>{v}</b>
              </span>
            ))}
        </div>
      </section>
    </>
  );
}
export default function Structure() {
  const [kind, K] = useState("List"),
    [tab, T] = useState("Experiment");
  const lesson = lessons.find((l) => l.kind === kind);
  return (
    <div className="lab">
      <div className="row flex-wrap mb-4">
        <FlaskConical className="mint" />
        <select
          aria-label="Data structure"
          value={kind}
          onChange={(e) => {
            K(e.target.value);
            T("Experiment");
          }}
        >
          {[...new Set(lessons.map((l) => l.group))].map((g) => (
            <optgroup key={g} label={g}>
              {lessons
                .filter((l) => l.group === g)
                .map((l) => (
                  <option key={l.kind}>{l.kind}</option>
                ))}
            </optgroup>
          ))}
        </select>
        {["Experiment", "Compare", "Challenges"].map((t) => (
          <button
            key={t}
            className={tab === t ? "selected" : ""}
            onClick={() => T(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Experiment" ? (
        <Experiment key={kind} lesson={lesson} />
      ) : tab === "Compare" ? (
        <Arena />
      ) : (
        <Challenges />
      )}
    </div>
  );
}
