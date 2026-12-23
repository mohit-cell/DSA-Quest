import { View, enabled } from "./RPG";
import React, { useState, useRef, useEffect } from "react";
function Network({ edges, vars }) {
  const nodes = [...new Set<number>(edges.flatMap(([u, v]) => [u, v]))];
  function xy(i) {
    let angle = (2 * Math.PI * nodes.indexOf(i)) / nodes.length;
    return [300 - 220 * Math.cos(angle), 130 + 95 * Math.sin(angle)];
  }
  return (
    <svg viewBox="0 0 600 260" width="100%">
      <defs>
        <marker
          id="arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto"
        >
          <path d="M0 0L10 5L0 10" fill="#87baff" />
        </marker>
      </defs>
      {edges.map(([u, v, w], i) => {
        const [x, y] = xy(u),
          [a, b] = xy(v),
          d = Math.hypot(a - x, b - y) || 1;
        return (
          <g key={i}>
            <line
              x1={x}
              y1={y}
              x2={a - (21 * (a - x)) / d}
              y2={b - (21 * (b - y)) / d}
              stroke={+vars.u == u && +vars.v == v ? "#42efcd" : "#5375b2"}
              strokeWidth={3}
              markerEnd="url(#arrow)"
            />
            <text x={(x + a) / 2} y={(y + b) / 2 - 6} fill="currentColor">
              {w}
            </text>
          </g>
        );
      })}
      {nodes.map((n) => {
        let [x, y] = xy(n);
        return (
          <g key={n}>
            <circle
              cx={x}
              cy={y}
              r={19}
              fill={
                n == +(vars.u ?? vars.i)
                  ? "#0f9677"
                  : n == +vars.v
                    ? "#7546be"
                    : "#283a64"
              }
            />
            <text x={x} y={y + 5} textAnchor="middle" fill="white">
              {n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
function describe(line) {
  const value = line.trim();
  for (const [pattern, text] of [
    [/^for /, "Advance the loop"],
    [/^while |^if /, "Check the condition"],
    [/^return/, "Return to the caller"],
    [/heappush/, "Insert into the priority queue"],
    [/heappop/, "Extract the highest priority item"],
    [/\.append/, "Append an element"],
    [/\.pop/, "Remove an element"],
    [/^def /, "Define the function"],
    [/\.next=/, "Redirect the node reference"],
    [/\],a\[/, "Swap elements"],
    [/=/, "Update local state"],
  ] as const)
    if (pattern.test(value)) return text;
  return "Execute the highlighted line";
}
export function Player({ frames, code }) {
  const [flat, F2] = useState(false);
  const [i, I] = useState(0),
    [play, P] = useState(false),
    [speed, F] = useState(350);
  useEffect(() => {
    if (play && i < frames.length - 1) {
      let t = setTimeout(() => I(i + 1), speed);
      return () => clearTimeout(t);
    }
    P(false);
  }, [play, i, speed, frames]);
  const f = frames[Math.min(i, frames.length - 1)],
    cells = f.cells || [];
  let marks = Object.entries(f.vars).filter(([k]) =>
    [
      "i",
      "j",
      "mid",
      "left",
      "right",
      "slow",
      "fast",
      "lo",
      "hi",
      "u",
      "v",
      "pos",
      "k",
    ].includes(k),
  );
  return (
    <div className="trace">
      <div className="row flex-wrap my-3">
        <button
          onClick={() => {
            I(0);
            P(false);
          }}
        >
          Reset
        </button>
        <button
          disabled={!i}
          onClick={() => {
            P(false);
            I(i - 1);
          }}
        >
          ←
        </button>
        <button
          className="primary"
          onClick={() => {
            if (i == frames.length - 1) I(0);
            P(!play);
          }}
        >
          {play ? "Pause" : "Play"}
        </button>
        <button
          disabled={i >= frames.length - 1}
          onClick={() => {
            P(false);
            I(i + 1);
          }}
        >
          →
        </button>
        <select
          aria-label="Speed"
          value={speed}
          onChange={(e) => F(+e.target.value)}
        >
          {[1000, 600, 350, 120, 30].map((n, j) => (
            <option value={n} key={n}>
              {["0.35×", "0.6×", "1×", "3×", "12×"][j]}
            </option>
          ))}
        </select>{" "}
        Step {i + 1} / {frames.length}
      </div>
      <input
        className="w-full"
        aria-label="Seek"
        type="range"
        min="0"
        max={frames.length - 1}
        value={i}
        onChange={(e) => I(+e.target.value)}
      />
      {enabled() && (
        <button onClick={() => F2(!flat)}>
          {flat ? "Show 3D" : "Show 2D"}
        </button>
      )}
      {!flat && enabled() ? (
        <View kind="trace" frame={f} code={code} />
      ) : f.edges?.length ? (
        <Network edges={f.edges} vars={f.vars} />
      ) : (
        <svg
          viewBox={"0 0 600 " + Math.max(1, Math.ceil(cells.length / 10)) * 74}
          width="100%"
        >
          {cells.map((x, j) => {
            let text = marks
                .filter(([k, v]) => +v == j)
                .map(([k]) => k)
                .join(","),
              changed = frames[i - 1]?.cells?.[j] !== x;
            return (
              <g
                transform={
                  "translate(" +
                  ((j % 10) * 60 + 1) +
                  "," +
                  (Math.floor(j / 10) * 74 + 2) +
                  ")"
                }
                key={j}
              >
                <rect
                  width="54"
                  height="42"
                  rx="7"
                  fill={text ? "#23bd9d" : changed ? "#8250c5" : "#25375a"}
                  stroke={
                    j >= +f.vars.left && j <= +f.vars.right ? "#5fffff" : "none"
                  }
                />
                <text
                  x="27"
                  y="26"
                  textAnchor="middle"
                  fill="white"
                  fontSize={14}
                >
                  {String(x).slice(0, 6)}
                </text>
                <text
                  y="60"
                  x="27"
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="11"
                >
                  {text || j}
                </text>
              </g>
            );
          })}
        </svg>
      )}
      <p>
        {f.stack.slice(1).join(" → ")} ·{" "}
        {f.event === "line"
          ? describe(code.split("\n")[f.line - 1] || "")
          : f.event}{" "}
        · line {f.line}
      </p>
      <pre>
        {Object.entries(f.vars)
          .map(([k, v]) => k + " = " + v)
          .join("\n")}
      </pre>
      <pre>
        {code.split("\n").map((l, j) => (
          <div key={j} className={f.line === j + 1 ? "selected" : ""}>
            {j + 1} {l}
          </div>
        ))}
      </pre>
    </div>
  );
}
export function Runner({ code, trace = false }) {
  let [busy, B] = useState(false),
    [res, R] = useState<any>(),
    worker = useRef<any>(null),
    timer = useRef<any>(null);
  function stop() {
    worker.current?.terminate();
    clearTimeout(timer.current);
    B(false);
  }
  useEffect(() => {
    stop();
    R(null);
    return stop;
  }, [code]);
  function start() {
    B(true);
    R(null);
    let w = (worker.current = new Worker("/engine.js"));
    timer.current = setTimeout(() => {
      stop();
      R({ status: "Time Limit Exceeded" });
    }, 15000);
    w.onmessage = ({ data }) => {
      if (!data.start) {
        stop();
        R(data);
      }
    };
    w.onerror = (e) => {
      stop();
      R({ status: e.message });
    };
    w.postMessage({ code, trace });
  }
  return (
    <>
      {!res?.frames?.length && <pre>{code}</pre>}
      <button onClick={busy ? stop : start}>
        {busy ? "Stop" : trace ? "Generate Python trace" : "Run example"}
      </button>
      {res && (
        <>
          <pre>{res.output || res.status}</pre>
          {res.frames?.length > 0 && <Player frames={res.frames} code={code} />}
        </>
      )}
    </>
  );
}
