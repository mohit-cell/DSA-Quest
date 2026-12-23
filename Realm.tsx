import { Legend, Portal, Skykeep } from "./Legends";
import { appearance } from "./appearance";
import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Sparkles, Line } from "@react-three/drei";
import * as T from "three";
import { db, topics, reaction, done } from "./store";
const tint = (i) => "hsl(" + ((i * 43 + 169) % 360) + ",85%,65%)";
const pref = matchMedia("(prefers-reduced-motion: reduce)");
const quiet = () => db.reduce || pref.matches;
const grade = () =>
  ["Low", "Medium", "High", "Ultra"].indexOf(db.graphics || "Medium");
function Block({
  at = [0, 0, 0],
  size = [1, 1, 1],
  color = "#426096",
  shape = "box",
  glow = false,
  rot = [0, 0, 0],
}: any) {
  return (
    <mesh position={at} scale={size} rotation={rot}>
      {shape === "box" ? (
        <boxGeometry />
      ) : shape === "gem" ? (
        <octahedronGeometry args={[0.65]} />
      ) : shape === "orb" ? (
        <icosahedronGeometry args={[0.54, 1]} />
      ) : shape === "ring" ? (
        <torusGeometry args={[0.5, 0.025, 6, 40]} />
      ) : (
        <cylinderGeometry args={[shape === "peak" ? 0 : 0.5, 0.5, 1, 8]} />
      )}
      <meshStandardMaterial
        color={color}
        emissive={glow ? color : "#000"}
        emissiveIntensity={0.6}
        metalness={0.25}
        roughness={0.5}
      />
    </mesh>
  );
}
function Label({ text, at, scale = 1, color = "#ffffff" }: any) {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 88;
    const ctx = canvas.getContext("2d");
    ctx.font = "bold 46px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.shadowBlur = 6;
    ctx.shadowColor = "#000";
    ctx.fillText(String(text), 256, 60, 490);
    const t = new T.CanvasTexture(canvas);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }, [text, color]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <sprite position={at} scale={[scale * 4, scale * 0.69, 1]}>
      <spriteMaterial map={map} depthTest={false} transparent />
    </sprite>
  );
}
function Island({ i, offset, select, active }) {
  const t = topics[i],
    list = db.list.filter((p) => p.topic === t),
    n = list.filter(done).length,
    c = tint(i);
  const arch = useRef<T.Group>(null),
    factory = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    if (arch.current && !quiet() && grade() > 0) {
      arch.current.position.y = 0.17 * Math.sin(clock.elapsedTime + i);
      if (factory.current)
        factory.current.children.forEach(
          (m, j) => (m.position.y = 0.23 * Math.sin(clock.elapsedTime * 2 + j)),
        );
    }
  });
  const type =
    i < 5
      ? "array"
      : i === 7
        ? "sort"
        : i < 9
          ? "towers"
          : i === 9
            ? "bits"
            : i === 10
              ? "chain"
              : i < 15
                ? "array"
                : i < 18 || i === 19
                  ? "tree"
                  : i === 18
                    ? "crystal"
                    : i < 22
                      ? "maze"
                      : i < 28
                        ? "graph"
                        : i < 30
                          ? "sand"
                          : "fort";
  const count = type === "maze" ? 9 : type === "fort" ? 9 : 5;
  return (
    <Moving at={offset}>
      <group
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta < 4) select(i);
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <group ref={arch}>
          <Skykeep active={active} index={i} still={quiet() || grade() === 0} />
          <Block
            shape="peak"
            rot={[Math.PI, 0, 0]}
            size={[3.55, 1.6, 3.55]}
            at={[0, -1, 0]}
            color="#263964"
          />
          <Block
            shape="tube"
            size={[3.45, 0.32, 3.45]}
            color={type === "sand" ? "#ec9a48" : n ? c : "#3b547d"}
          />
          <Block
            shape="ring"
            size={[3.7, 3.7, 3.7]}
            rot={[Math.PI / 2, 0, 0]}
            glow
            color={active ? "white" : c}
          />
          {type === "maze" && (
            <Block
              shape="ring"
              glow
              color="#ff8eff"
              at={[0, 0.98, 0.8]}
              size={[1.4, 1.4, 1.4]}
            />
          )}
          {type === "sand" && (
            <Block
              shape="orb"
              glow
              color="#ffcb49"
              at={[0, 2, -0.7]}
              size={[0.74, 0.74, 0.74]}
            />
          )}
          <group ref={type === "sort" ? factory : null}>
            {Array.from({ length: count }, (_, j) => {
              let x = (j - 2) * 0.52,
                y = 0.54,
                z = Math.sin(j + i) * 0.5,
                h = 0.64,
                shape = "box",
                color = c,
                label = "";
              switch (type) {
                case "array":
                  label = String((i + j * 3) % 10);
                  z = 0;
                  break;
                case "bits":
                  label = String(j % 2);
                  h = 1 + (j % 2);
                  y = h / 2 + 0.2;
                  color = "#11a787";
                  break;
                case "sort":
                  h = 0.36 + j * 0.33;
                  y = 0.2 + h / 2;
                  label = String(j + 1);
                  break;
                case "tree":
                case "sand":
                case "crystal":
                  shape = type === "crystal" ? "gem" : "peak";
                  h = 0.9 + Math.sin(j + i) ** 2 * 1.3;
                  y = 0.2 + h / 2;
                  color =
                    type === "sand"
                      ? "#ffd352"
                      : type === "tree"
                        ? "#2ce7a7"
                        : c;
                  break;
                case "chain":
                case "graph":
                  shape = "orb";
                  y = 0.97 + Math.sin(j * 2) * 0.48;
                  break;
                case "towers":
                  shape = "tube";
                  h = j === 2 ? 2.3 : 1 + (j % 2) * 0.41;
                  y = 0.2 + h / 2;
                  break;
                default:
                  x = ((j % 3) - 1) * 0.78;
                  z = (Math.floor(j / 3) - 1) * 0.77;
                  h = type === "maze" ? 0.7 : j === 4 ? 2 : 1;
                  y = 0.2 + h / 2;
              }
              return (
                <group key={j}>
                  {type === "tree" && (
                    <>
                      <Block
                        shape="tube"
                        at={[x, 0.55, z]}
                        size={[0.14, 0.9, 0.14]}
                        color="#674334"
                      />
                      <Block
                        shape="peak"
                        at={[x, y + 0.6, z]}
                        size={[0.74, h * 0.64, 0.74]}
                        color="#6ffbcb"
                      />
                    </>
                  )}
                  {type === "chain" && j < 4 && (
                    <Block
                      shape="ring"
                      at={[x + 0.26, 0.68, 0]}
                      size={[0.55, 0.37, 0.22]}
                      glow
                      color="#f9cf7c"
                    />
                  )}
                  {type === "fort" && (
                    <Block
                      shape="gem"
                      glow
                      color="#95e9fc"
                      at={[x, h + 0.22, z]}
                      size={[0.22, 0.31, 0.22]}
                    />
                  )}
                  <Block
                    at={[x, y, z]}
                    shape={shape}
                    color={color}
                    glow={j < n / 4}
                    size={[
                      type === "maze" ? 0.18 : shape === "peak" ? 0.84 : 0.45,
                      h,
                      type === "maze" ? 0.92 : 0.45,
                    ]}
                    rot={[0, type === "maze" ? (j % 2) * 1.57 : 0, 0]}
                  />
                  {label && (
                    <Label
                      color="#081937"
                      text={label}
                      at={[x, y, z + 0.26]}
                      scale={0.54}
                    />
                  )}
                  {["graph", "chain", "towers"].includes(type) && j !== 2 && (
                    <Line
                      points={[
                        [0, 0.6, 0],
                        [x, y, z],
                      ]}
                      color={c}
                      lineWidth={2}
                    />
                  )}
                </group>
              );
            })}
          </group>
          {active && (
            <group position={[0, 1.23, -1.06]} scale={1.39}>
              <Portal color={c} still={quiet() || grade() === 0} />
            </group>
          )}
          {n > 0 && !active && (
            <Block
              shape="ring"
              size={[1.3, 1.3, 1.3]}
              at={[0, 1.2, -0.8]}
              color={c}
              glow
            />
          )}
          <Label at={[0, 2.95, 0]} text={t} scale={1.12} />
          <Label
            at={[0, -1.82, 0]}
            text={n + " / " + list.length}
            color={c}
            scale={0.86}
          />
        </group>
      </group>
    </Moving>
  );
}
function Atlas({ index, select }) {
  return (
    <>
      {[-2, -1, 0, 1, 2].map((j) => {
        let i = (index + j + 40) % 40,
          at: [number, number, number] = [j * 4.85, 0, -Math.abs(j) * 2];
        return (
          <group key={i}>
            <Island i={i} offset={at} active={!j} select={select} />
            {!!j && (
              <Line
                points={[
                  [0, 0.16, 0],
                  [at[0] / 2, 0.8, at[2] / 2],
                  [at[0], 0.16, at[2]],
                ]}
                color={
                  db.list.some((p) => p.topic === topics[i] && p.won)
                    ? tint(i)
                    : "#344b75"
                }
                lineWidth={3}
              />
            )}
          </group>
        );
      })}
    </>
  );
}
function Moving({ at, children }: any) {
  const g = useRef<T.Group>(null);
  const dest = new T.Vector3(...at);
  useFrame((_, dt) => {
    if (g.current)
      g.current.position.lerp(dest, quiet() ? 1 : Math.min(1, dt * 12));
  });
  const first = useRef(at);
  return (
    <group ref={g} position={quiet() || grade() === 0 ? at : first.current}>
      {children}
    </group>
  );
}
function TraceWorld({ frame: f, code = "", bits, select }: any) {
  const v = f?.vars || {},
    edges = f?.edges || [],
    links = f?.links || [],
    cells = bits || f?.cells || [];
  const tree = code.includes("2*i+1") && code.includes("order.append");
  const nodes = tree
    ? cells.map((_, i) => i)
    : [...new Set<number>(edges.flatMap(([u, w]) => [u, w]))];
  const sorting = code.includes("a[i]>a[i+1]"),
    dp = code.includes("dp=["),
    binary = code.includes("bisect.bisect_left");
  const recursive =
    !bits &&
    !nodes.length &&
    !links.length &&
    (!cells.length ||
      f?.stack?.includes("search") ||
      f?.stack?.includes("fib"));
  const a = links.length
    ? links.map((l) => l[1])
    : recursive
      ? f.stack.slice(1)
      : cells;
  const pos = (i): [number, number, number] => {
    if (tree) {
      const d = Math.floor(Math.log2(i + 1)),
        width = 2 ** d;
      return [10 * ((i + 1.5 - width) / width - 0.5), 2 - d * 0.85, 0];
    }
    let t = (nodes.indexOf(i) * Math.PI * 2) / nodes.length;
    return [3.25 * Math.cos(t), 1.88 * Math.sin(t), 0.45 * Math.sin(t * 2)];
  };
  const width = Math.min(8, a.length),
    max = Math.max(1, ...a.map((x) => Math.abs(+x) || 0));
  const coords = (j): [number, number, number] =>
    recursive
      ? [0, (j - (a.length - 1) / 2) * 0.7, 0]
      : [
          ((j % width) - (width - 1) / 2) * 1.07,
          sorting ? -0.8 : 0,
          (Math.floor(j / width) - (Math.ceil(a.length / width) - 1) / 2) * 1.4,
        ];
  if (nodes.length)
    return (
      <group scale={Math.min(1, 14 / nodes.length + 0.35)}>
        {edges.map(([u, w, c], i) => {
          const a = pos(u),
            b = pos(w),
            lit = +v.i === w || (+v.u === u && +v.v === w);
          return (
            <group key={i}>
              <Line
                points={[a, b]}
                color={lit ? "#55ffda" : "#4778bb"}
                lineWidth={lit ? 4 : 2}
              />
              {!tree && (
                <Label
                  text={"→ " + w + " · " + c}
                  at={a.map((x, j) => (x + b[j]) / 2)}
                  scale={0.57}
                />
              )}
            </group>
          );
        })}
        {nodes.map((i) => (
          <group key={i} position={pos(i)}>
            {f.active?.includes(i) && (
              <Block
                shape="ring"
                size={[1.26, 1.26, 1.26]}
                color="#ffcf78"
                glow
              />
            )}
            <Block
              shape="orb"
              color={
                i === +(v.u ?? v.i)
                  ? "#1cd7a6"
                  : i === +v.v
                    ? "#e38641"
                    : "#375ab8"
              }
              glow
            />
            <Label text={tree ? cells[i] : i} at={[0, 0, 0.5]} scale={0.8} />
          </group>
        ))}
      </group>
    );
  return (
    <group scale={Math.min(1, recursive ? 6 / a.length : 45 / a.length)}>
      {a.map((x, j) => {
        let lit = !!bits
          ? !!+x
          : f.active
            ? f.active.includes(j)
            : ["i", "j", "mid", "left", "right"].some((k) => +v[k] === j);
        if (binary && (j < +v.left || j >= +v.right)) return null;
        let h = sorting
          ? 0.32 + (Math.abs(+x) / max) * 2
          : recursive
            ? 0.53
            : 0.75;
        const at = coords(j),
          ptr = links.length
            ? links.findIndex((l) => l[0] === links[j][2])
            : -1;
        return (
          <React.Fragment
            key={
              links.length
                ? links[j][0]
                : sorting
                  ? x + "-" + a.slice(0, j).filter((y) => y === x).length
                  : j
            }
          >
            <Moving at={at}>
              <group position={[0, h / 2, 0]} onClick={() => bits && select(j)}>
                {lit && f?.active && !quiet() && grade() > 0 && (
                  <Sparkles count={7} size={3} scale={1.22} color="#ffe491" />
                )}
                <Block
                  size={[recursive ? 3 : 0.89, h, 0.89]}
                  color={
                    lit
                      ? "#15c4a1"
                      : dp && [+v.i - 1, +v.i - 2].includes(j)
                        ? "#b45ede"
                        : "#305199"
                  }
                  glow={lit}
                />
                <Label
                  text={links.length ? j + " · " + x : x}
                  at={[0, 0, 0.46]}
                  scale={0.73}
                />
                <Label
                  text={
                    links.length
                      ? links[j][3] + " → " + (ptr >= 0 ? ptr : "∅")
                      : recursive
                        ? ""
                        : bits
                          ? 31 - j
                          : j
                  }
                  at={[0, h / 2 + 0.23, 0]}
                  color="#9beaff"
                  scale={0.46}
                />
              </group>
            </Moving>
            {ptr >= 0 && (
              <Line
                points={[
                  at,
                  [at[0], 1.38, at[2]],
                  [coords(ptr)[0], 1.38, coords(ptr)[2]],
                  [coords(ptr)[0], 0.75, coords(ptr)[2]],
                ]}
                color="#42fadc"
                lineWidth={2}
              />
            )}
            {dp &&
              j === +v.i &&
              j >= 2 &&
              [1, 2].map((k) => (
                <Line
                  key={k}
                  points={[coords(j - k), [at[0], 1.6, at[2]], at]}
                  color="#ffc56b"
                  lineWidth={2}
                />
              ))}
          </React.Fragment>
        );
      })}
    </group>
  );
}
function Camera({ wide, reset }) {
  const camera = useThree((s) => s.camera),
    size = useThree((s) => s.size);
  const controls = useRef<any>(null);
  useEffect(() => {
    controls.current?.reset();
    if (!wide) {
      camera.zoom = Math.min(1, (size.width / size.height) * 1.06);
      camera.updateProjectionMatrix();
    }
    if (wide) {
      camera.zoom = Math.min(
        1,
        size.width / size.height / (wide === "map" ? 2.9 : 1.7),
      );
      camera.updateProjectionMatrix();
    }
  }, [reset, size.width, size.height]);
  return (
    <OrbitControls
      ref={controls}
      enableDamping={!quiet() && grade() > 0}
      enablePan={!!wide}
      minDistance={1.8}
      maxDistance={wide ? 45 : 10}
      makeDefault
    />
  );
}
export default function Realm(props: any) {
  const { kind, index = 0, paused } = props,
    wide = ["map", "trace"].includes(kind),
    [reset, R] = useState(0);
  const frame = useRef<HTMLDivElement>(null),
    [visible, V] = useState(true),
    [shown, H] = useState(!document.hidden);
  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => V(entry.isIntersecting));
    obs.observe(frame.current);
    const change = () => H(!document.hidden);
    document.addEventListener("visibilitychange", change);
    return () => {
      obs.disconnect();
      document.removeEventListener("visibilitychange", change);
      document.body.style.cursor = "";
    };
  }, []);
  const still =
    quiet() ||
    paused ||
    (props.compact && kind === "boss" && !props.cast) ||
    (grade() === 0 && !props.cast && !reaction.includes("win")) ||
    (kind === "trace" && !props.frame);
  return (
    <div
      className={"realm " + (kind === "hero" ? "adventurer" : kind)}
      ref={frame}
    >
      <Canvas
        dpr={[1, [1, 1.25, 1.65, 2][grade()]]}
        gl={{
          antialias: grade() > 0,
          alpha: true,
          powerPreference: grade() === 0 ? "low-power" : "default",
        }}
        frameloop={!visible || !shown ? "never" : still ? "demand" : "always"}
        camera={{
          position:
            kind === "map"
              ? [0, 6, 15]
              : wide
                ? [0, 4, 8]
                : kind === "bot"
                  ? [0, 0, 3.5]
                  : [0, 1, 5.85],
          fov: kind === "map" ? 32 : wide ? 36 : 39,
        }}
      >
        <ambientLight intensity={1.55} />
        <directionalLight position={[4, 5, 4]} intensity={2.5} />
        <pointLight position={[-2, 2, -2]} intensity={29} color="#68bfff" />
        <Suspense fallback={null}>
          {kind === "map" ? (
            <Atlas index={index} select={props.select} />
          ) : kind === "trace" ? (
            <TraceWorld {...props} />
          ) : (
            <Legend {...props} still={still} />
          )}
          {kind === "hero" && (
            <>
              <group
                position={[0, -1.341, 0]}
                rotation-x={-Math.PI / 2}
                scale={1.16}
              >
                <Portal
                  color={appearance(props.preview).accent}
                  still={still}
                />
              </group>
              <Block
                at={[0, -1.48, 0]}
                shape="tube"
                size={[2.64, 0.18, 2.64]}
                color="#192f58"
              />
              <Block
                at={[0, -1.36, 0]}
                shape="ring"
                rot={[Math.PI / 2, 0, 0]}
                size={[2.64, 2.64, 2.64]}
                glow
                color={appearance(props.preview).accent}
              />
            </>
          )}
          {!wide && !still && kind !== "bot" && (
            <Sparkles
              count={[8, 30, 60, 105][grade()]}
              scale={5}
              color={tint(index)}
              size={3}
            />
          )}
        </Suspense>
        {kind !== "bot" && <Camera wide={wide ? kind : ""} reset={reset} />}
      </Canvas>
      {kind !== "bot" && !props.compact && (
        <button
          className="resetCam"
          title="Reset camera"
          aria-label="Reset camera"
          onClick={() => R(reset + 1)}
        >
          ↺
        </button>
      )}
    </div>
  );
}
