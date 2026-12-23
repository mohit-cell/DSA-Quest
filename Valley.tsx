import React, { useRef, useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { db, topics, done, region, regions, battle } from "./store";
const sites = [
  [452, 474],
  [818, 273],
  [365, 304],
  [311, 497],
  [411, 395],
  [509, 319],
  [688, 298],
  [673, 490],
  [562, 407],
  [499, 581],
  [570, 205],
  [705, 387],
  [649, 589],
  [273, 160],
];
const names = [
  "Arrays",
  "Search",
  "Bits",
  "Lists",
  "Stacks",
  "Strings",
  "Forest",
  "Heaps",
  "Tries",
  "Maze",
  "Graphs",
  "Greedy",
  "DP",
  "Design",
];
export function Valley({ index, choose, enter }) {
  const current = regions.indexOf(region({ topic: topics[index] }));
  const [zoom, Z] = useState(1),
    [offset, O] = useState([0, 0]),
    drag = useRef(null);
  const area = useRef<HTMLDivElement>(null);
  function move(x, y, z = zoom) {
    const box = area.current.getBoundingClientRect();
    const cap = (v, length) =>
      Math.sign(v) * Math.min(Math.abs(v), (length * (z - 1)) / 2);
    O([cap(x, box.width), cap(y, box.height)]);
  }
  function scale(z) {
    Z(z);
    move((offset[0] * z) / zoom, (offset[1] * z) / zoom, z);
  }
  const parts = topics
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => region({ topic: t }) === regions[current]);
  const counts = regions.map((r) => db.list.filter((p) => region(p) === r));
  const group = counts[current];
  return (
    <div className="valley">
      <div
        className="terrain"
        ref={area}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button") || zoom === 1) return;
          drag.current = [e.clientX - offset[0], e.clientY - offset[1]];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current)
            move(e.clientX - drag.current[0], e.clientY - drag.current[1]);
        }}
        onLostPointerCapture={() => (drag.current = null)}
      >
        <div
          className="land"
          style={{
            transform:
              "translate(" +
              offset[0] +
              "px," +
              offset[1] +
              "px) scale(" +
              zoom +
              ")",
          }}
        >
          {sites.map(([x, y], i) => {
            const n = counts[i].filter(done).length;
            return (
              <button
                key={i}
                className={"site " + (current === i ? "here" : "")}
                aria-label={regions[i]}
                aria-pressed={current === i}
                style={{
                  left: x / 10.24 + "%",
                  top: y / 7.68 + "%",
                  transform:
                    "translate(-50%,-50%) scale(" + 1 / Math.sqrt(zoom) + ")",
                }}
                onClick={() =>
                  choose(
                    topics.findIndex(
                      (t) => region({ topic: t }) === regions[i],
                    ),
                  )
                }
              >
                <i
                  style={{
                    background:
                      "conic-gradient(#4fffd3 " +
                      (360 * n) / counts[i].length +
                      "deg,#192c37ce 0)",
                  }}
                >
                  <b>{n === counts[i].length ? "✓" : i + 1}</b>
                </i>
                <span>{names[i]}</span>
              </button>
            );
          })}
        </div>
        <div className="mapTools">
          {[
            [Plus, Math.min(3, zoom + 0.5), "Zoom in"],
            [Minus, Math.max(1, zoom - 0.5), "Zoom out"],
            [RotateCcw, 1, "Reset map"],
          ].map(([Icon, z, s]: any) => (
            <button key={s} aria-label={s} onClick={() => scale(z)}>
              <Icon size={16} />
            </button>
          ))}
        </div>
      </div>
      <div className="regionInfo">
        <strong className="eyebrow">
          REGION {String(current + 1).padStart(2, "0")}
        </strong>
        <h2>{regions[current]}</h2>
        <small>
          {group.filter(done).length} of {group.length} checkpoints
        </small>
        <div className="track my-4">
          <div
            style={{
              width: (100 * group.filter(done).length) / group.length + "%",
            }}
          />
        </div>
        {parts.map(({ t, i }) => (
          <button
            key={t}
            className={i === index ? "selected" : ""}
            onClick={() => choose(i)}
          >
            {t}
            <small>
              {group.filter((p) => p.topic === t && done(p)).length}/
              {group.filter((p) => p.topic === t).length}
            </small>
          </button>
        ))}
        <p>
          {battle(topics[index]).name} · {battle(topics[index]).hp} HP
        </p>
        <button className="primary" onClick={() => enter(topics[index])}>
          Enter topic →
        </button>
      </div>
    </div>
  );
}
