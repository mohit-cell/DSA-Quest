import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { db } from "../store";
import { View, enabled } from "../RPG";
const clip = (x, n = 11) =>
  String(x).length > n ? String(x).slice(0, n - 1) + "…" : String(x);
export function Cells({
  cells,
  active = [],
  codes = [],
  kind = "",
  prev = [],
  special = false,
}: any) {
  const used = Object.create(null);
  return (
    <div
      className={
        "cells " +
        (kind === "Stack" ? "tower" : kind === "Deque" ? "chunks" : "")
      }
    >
      {cells.map((x, i) => {
        let id = String(x.id ?? i);
        used[id] = (used[id] || 0) + 1;
        let mark = active.includes(i),
          changed = prev[i]?.value !== x.value;
        return (
          <motion.div
            key={id + "-" + used[id]}
            layout={!db.reduce}
            initial={db.reduce ? false : { opacity: 0.3, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={"slot " + (mark ? "hot" : changed ? "changed" : "")}
            title={x.value + " · " + x.type}
          >
            <small>
              {kind === "Stack" && i === cells.length - 1
                ? "TOP"
                : /Queue|Deque/.test(kind)
                  ? i === 0
                    ? "FRONT"
                    : i === cells.length - 1
                      ? "REAR"
                      : i
                  : i}
            </small>
            <b>{clip(x.value, 18)}</b>
            <small>
              {codes[i] ||
                (/List|Tuple|String/.test(kind)
                  ? i - cells.length + " · "
                  : "") + (!special && id.startsWith("O") ? id : "")}
            </small>
          </motion.div>
        );
      })}
    </div>
  );
}
export function Network({
  nodes,
  edges,
  active = [],
  graph = false,
  directed = true,
  linked = false,
  visited = [],
  memory = false,
  previous = {},
}: any) {
  const [placed, P] = useState({}),
    drag = useRef(null);
  let coords = new Map(),
    depth = new Map(),
    incoming = new Set(edges.map((e) => e[1]));
  const forest = !linked && !graph;
  if (forest) {
    let q = nodes.filter((n) => !incoming.has(n[0])).map((n) => n[0]);
    q.forEach((n) => depth.set(n, 0));
    for (let n of q)
      for (let [a, b] of edges)
        if (a === n && !depth.has(b)) {
          depth.set(b, depth.get(n) + 1);
          q.push(b);
        }
  }
  const rows = new Map();
  nodes.forEach(([id], i) => {
    let d = forest
      ? depth.get(id) || 0
      : linked
        ? Math.floor(i / 6)
        : memory
          ? Math.floor(i / 5)
          : 0;
    if (!rows.has(d)) rows.set(d, []);
    rows.get(d).push(id);
  });
  if (memory) {
    rows.clear();
    depth.clear();
    const q = nodes.filter((n) => n[2] === "binding").map((n) => n[0]);
    q.forEach((id) => depth.set(id, 0));
    for (let id of q)
      for (let [u, v] of edges)
        if (id === u && !depth.has(v)) {
          depth.set(v, depth.get(u) + 1);
          q.push(v);
        }
    for (let [id] of nodes) {
      let d = depth.get(id) ?? 1;
      if (!rows.has(d)) rows.set(d, []);
      rows.get(d).push(id);
    }
  }
  const W = Math.max(
      625,
      ...[...rows.values()].map((a) => a.length * (graph ? 44 : 104)),
    ),
    H = graph ? 350 : Math.max(170, (Math.max(...rows.keys()) + 1) * 105 + 42);
  nodes.forEach(([id], i) => {
    const row = forest
      ? depth.get(id) || 0
      : linked
        ? Math.floor(i / 6)
        : memory
          ? Math.floor(i / 5)
          : 0;
    const list = rows.get(row),
      angle = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
    coords.set(
      id,
      graph
        ? placed[id] || [
            W / 2 + Math.cos(angle) * W * 0.37,
            H / 2 + Math.sin(angle) * 125,
          ]
        : [((list.indexOf(id) + 0.5) * W) / list.length, row * 105 + 68],
    );
  });
  function move(e) {
    if (drag.current === null) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      e.currentTarget.getScreenCTM().inverse(),
    );
    P({
      ...placed,
      [drag.current]: [
        Math.max(36, Math.min(W - 36, p.x)),
        Math.max(36, Math.min(H - 36, p.y)),
      ],
    });
  }
  return (
    <div className="diagramScroll">
      <svg
        viewBox={"0 0 " + W + " " + H}
        style={{
          minWidth: W > 650 ? W : Math.min(500, nodes.length * 66),
          touchAction: graph ? "none" : "auto",
        }}
        onPointerMove={move}
        onLostPointerCapture={() => (drag.current = null)}
      >
        <defs>
          <marker
            id="ptrTip"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto"
          >
            <path d="M0 0L10 5L0 10" fill="#82d5fe" />
          </marker>
        </defs>
        {edges.map(([u, v, w], i) => {
          if (!coords.has(u) || !coords.has(v)) return null;
          const [x, y] = coords.get(u),
            [a, b] = coords.get(v),
            d = Math.hypot(a - x, b - y) || 1;
          let bend = linked ? -36 : memory && Math.abs(x - a) > 100 ? -15 : 0,
            px = (x + a) / 2 - ((b - y) / d) * bend,
            py = (y + b) / 2 + ((a - x) / d) * bend;
          const len = Math.hypot(a - px, b - py) || 1,
            r = memory
              ? Math.min(
                  48,
                  1 /
                    Math.max(
                      Math.abs(a - px) / len / 44,
                      Math.abs(b - py) / len / 24,
                    ),
                )
              : 26;
          const line =
            u === v
              ? "M" + x + " " + (y - 22) + "c-60 -55 60 -55 5 0"
              : "M" +
                x +
                " " +
                y +
                " Q" +
                px +
                " " +
                py +
                " " +
                (a - ((a - px) / len) * r) +
                " " +
                (b - ((b - py) / len) * r);
          return (
            <g key={i}>
              <path
                d={line}
                fill="none"
                stroke={
                  previous[v] === u ||
                  (active.includes(u) && active.includes(v))
                    ? "#42f6bd"
                    : "#5b82ab"
                }
                strokeWidth={2}
                markerEnd={directed ? "url(#ptrTip)" : undefined}
              />
              {w !== "" && (
                <text
                  x={(x + a + 2 * px) / 4}
                  y={(y + b + 2 * py) / 4 - 5}
                  fill="#b6d3fe"
                  fontSize="12"
                  textAnchor="middle"
                >
                  {w}
                </text>
              )}
            </g>
          );
        })}
        {nodes.map(([id, val, tag, red], i) => {
          const [x, y] = coords.get(id),
            on = active.includes(id);
          const fill = on
            ? "#086e62"
            : red
              ? "#a73254"
              : visited.includes(id) || tag === "end"
                ? "#473597"
                : "#152944";
          return (
            <motion.g
              key={id}
              className={on ? "litNode" : ""}
              animate={{ x, y }}
              initial={false}
              transition={{ duration: graph || db.reduce ? 0 : 0.24 }}
              style={{ cursor: graph ? "grab" : "default" }}
              onPointerDown={(e) => {
                if (graph) {
                  drag.current = id;
                  e.currentTarget.ownerSVGElement.setPointerCapture(
                    e.pointerId,
                  );
                }
              }}
            >
              <title>{String(id) + " · " + val + " " + tag}</title>
              <rect
                x={memory ? -44 : -26}
                y="-23"
                width={memory ? 88 : 52}
                height="46"
                rx={memory ? 9 : linked ? 8 : 23}
                fill={fill}
                stroke={on ? "#50ffd9" : "#689bcc"}
                strokeWidth={on ? 3 : 1.5}
              />
              <text
                fill="#fff"
                textAnchor="middle"
                y="5"
                fontSize={String(val).length > 5 ? 11 : 15}
              >
                {clip(val, memory ? 12 : 7)}
              </text>
              <text fill="#b3cced" textAnchor="middle" fontSize="11" y="40">
                {clip(tag, 18)}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
function Memory({ f }) {
  if (!f.heap?.length) return null;
  const references = [
    ...f.refs.map(([k, id]) => [k, id, ""]),
    ...f.heap.flatMap((x) => x.links.map((id, i) => [x.id, id, i])),
  ];
  return (
    <>
      <h3>Bindings and objects</h3>
      <Network
        memory
        nodes={[
          ...f.refs.map(([k]) => [k, k, "binding"]),
          ...f.heap.map((x) => [
            x.id,
            x.value,
            x.id +
              " · " +
              x.type +
              " · " +
              references.filter((e) => e[1] === x.id).length +
              " refs",
          ]),
        ]}
        edges={references}
      />
      <small>
        Visible references only · O labels identify objects within this run.
      </small>
    </>
  );
}
function Slots({ hashes }) {
  let size = 8;
  while (hashes.length * 3 > size * 2) size *= 2;
  const slots = Array.from({ length: size }, (_, i) => ({
    value: "∅",
    id: String(i),
  }));
  for (let [k, h] of hashes) {
    let p = Number(BigInt(h) & BigInt(size - 1));
    while (slots[p].value !== "∅") p = (p + 1) % size;
    slots[p].value = k;
  }
  return (
    <details open>
      <summary>
        Linear probing model · {hashes.length}/{size} slots
      </summary>
      <Cells cells={slots} special />
      <small>
        Simulated from current keys, not CPython’s physical layout. Hash values
        come from Python.
      </small>
      <pre>{hashes.map(([k, h]) => k + " → " + h).join("\n")}</pre>
    </details>
  );
}
export function Diagram({ f, prev, kind, mode3, code }) {
  const heap = /heap|Priority/.test(kind),
    graph = kind === "Graph",
    linked = kind.includes("linked"),
    cells = f.cells || [],
    active =
      f.extra.active ||
      ["i", "j", "left", "right"]
        .map((k) => Number(f.variables[k]))
        .filter(Number.isInteger);
  const vertices = heap
    ? cells.map((v, i) => [i, v.value, "i = " + i])
    : f.nodes;
  const edges = heap
    ? vertices.slice(1).map(([j]) => [Math.floor((j - 1) / 2), j, ""])
    : f.edges;
  const has3 =
    enabled() &&
    (cells.length || graph || kind === "Recursion") &&
    !linked &&
    !heap;
  return (
    <>
      <div className="row flex-wrap metrics">
        {Object.entries(f.info).map(([k, v]) => (
          <span key={k}>
            {k} <b>{String(v)}</b>
          </span>
        ))}
      </div>
      {kind === "Deque" && cells.length > 0 && (
        <small>Conceptual chunks · 4 displayed references per block</small>
      )}
      {f.venn && (
        <svg className="venn" viewBox="0 0 470 184">
          <circle cx="175" cy="89" r="84" fill="#00e6bc30" stroke="#4cf5d2" />
          <circle cx="295" cy="89" r="84" fill="#648cff44" stroke="#809fff" />
          {f.venn.map((v, i) => (
            <motion.text
              key={v + i}
              initial={db.reduce ? false : { opacity: 0.25 }}
              animate={{ opacity: 1 }}
              fill="white"
              fontSize="12"
              textAnchor="middle"
              x={125 + i * 110}
              y="94"
            >
              {clip(v, i === 1 ? 7 : 14)}
            </motion.text>
          ))}
          <text x="133" y="38" fill="#b3fff3">
            A
          </text>
          <text x="325" y="38" fill="#a2c0ff">
            B
          </text>
        </svg>
      )}
      {mode3 && has3 ? (
        <View
          kind="trace"
          code={code}
          frame={{
            ...f,
            active,
            vars: f.variables,
            stack: f.stack.map((s) => s.name),
            cells: cells.map((c) => c.value),
            edges: graph ? edges : [],
          }}
        />
      ) : (
        vertices.length > 0 && (
          <Network
            nodes={vertices}
            edges={edges}
            graph={graph}
            linked={linked}
            directed={f.directed !== false}
            active={active}
            visited={f.extra.visited}
            previous={f.extra.previous}
          />
        )
      )}
      {kind === "Recursion" && (
        <div className="frames">
          {f.stack
            .slice()
            .reverse()
            .map((s, i) => (
              <div className={i ? "" : "hot"} key={i}>
                {s.name} · {JSON.stringify(s.local)}
              </div>
            ))}
        </div>
      )}
      {f.layers?.map((m, i) => (
        <pre key={i}>
          Layer {i}　{m}
        </pre>
      ))}
      {f.items.length > 0 && (
        <div className="pairs">
          {f.items.map(([k, v], i) => (
            <div key={i}>
              <code>{k}</code> → <b>{v}</b>
            </div>
          ))}
        </div>
      )}
      {cells.length > 0 && (
        <Cells
          cells={cells}
          kind={kind}
          prev={prev?.cells || []}
          codes={f.codes}
          active={active}
        />
      )}
      {kind === "Tuple" && f.comparison && (
        <>
          <small>List copy · independent slots</small>
          <Cells cells={f.comparison} kind="List" />
        </>
      )}
      {kind === "List" && f.info["Allocated slots"] > f.info.Length && (
        <div className="vacant">
          {Array.from(
            { length: Math.min(16, f.info["Allocated slots"] - f.info.Length) },
            (_, i) => (
              <i key={i}>∅</i>
            ),
          )}
        </div>
      )}
      {kind === "List" && f.info["Allocated slots"] > f.info.Length && (
        <small>
          {f.info["Allocated slots"] - f.info.Length} unused slots ·{" "}
          {prev?.info?.["Allocated slots"] != null &&
          f.info["Allocated slots"] !== prev.info["Allocated slots"]
            ? "Capacity changed"
            : "Reference array"}
        </small>
      )}
      {kind === "Iterators" && f.iterState && (
        <>
          <small>Iterator position · {f.iterState.index}</small>
          <Cells cells={f.iterState.values} active={[f.iterState.index]} />
        </>
      )}
      {kind === "Generators" && (
        <div className="frames">
          <div className="hot">
            {f.info.Generator} · {f.variables?.i || "yield on demand"}
          </div>
        </div>
      )}
      {f.suspended && <pre>Suspended　{f.suspended}</pre>}
      {f.hashes && <Slots hashes={f.hashes} />}
      {f.matrix && (
        <details>
          <summary>Adjacency matrix, edge list and neighbor dictionary</summary>
          <pre>
            {f.matrix.map((r) => r.map((v) => v ?? "·").join("  ")).join("\n")}
            {"\n" + JSON.stringify(edges) + "\n" + f.neighbors}
          </pre>
        </details>
      )}
      {f.heap?.length > 0 && (
        <details open={kind === "Memory"}>
          <summary>Object references</summary>
          <Memory f={f} />
        </details>
      )}
      {!cells.length &&
        !vertices.length &&
        !f.items.length &&
        !f.heap?.length &&
        kind !== "Recursion" && (
          <pre>
            {Object.entries(f.variables)
              .map(([k, v]) => k + " = " + v)
              .join("\n") || "No values yet. Step forward or add an operation."}
          </pre>
        )}
      {Object.keys(f.extra).length > 0 && (
        <pre>{JSON.stringify(f.extra, null, 1)}</pre>
      )}
    </>
  );
}
