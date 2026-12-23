import { monsters } from "./Bestiary";
import React, { useMemo, useRef } from "react";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useFrame } from "@react-three/fiber";
import { appearance } from "./appearance";
import { bond, magic } from "./fantasy";
import { db, topics, reactTo, reaction } from "./store";

type Point = [number, number, number];
const gold = "#ebb662",
  ink = "#101628",
  silver = "#c5d9ec",
  sides = [-1, 1];
const tint = (i: number) => "hsl(" + ((i * 43 + 169) % 360) + ",85%,65%)";
// Bake all rigid details in one joint into a single vertex-colored mesh.
function sculpt() {
  const parts: T.BufferGeometry[] = [];
  function add(g: T.BufferGeometry, c: string, p: Point) {
    const geo = g.index ? g.toNonIndexed() : g;
    geo.translate(...p);
    const colors = new Float32Array(geo.attributes.position.count * 3),
      color = new T.Color(c);
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    parts.push(geo);
  }
  function oval(c: string, p: Point, x: number, y = x, z = x, r = 0) {
    add(new T.SphereGeometry(1, 14, 10).scale(x, y, z).rotateZ(r), c, p);
  }
  function rod(c: string, a: Point, b: Point, r: number, end = r, n = 8) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a));
    const g = new T.CylinderGeometry(end, r, v.length(), n);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        v.normalize(),
      ),
    );
    add(g, c, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
  }
  function gem(c: string, p: Point, x: number, y = x, z = x) {
    add(new T.OctahedronGeometry().scale(x, y, z), c, p);
  }
  function plate(c: string, z: number, xy: number[][], depth = 0.035) {
    const shape = new T.Shape(xy.map(([x, y]) => new T.Vector2(x, y)));
    add(
      new T.ExtrudeGeometry(shape, {
        depth,
        bevelThickness: 0.012,
        bevelSize: 0.009,
        bevelSegments: 1,
      }),
      c,
      [0, 0, z],
    );
  }
  return { oval, rod, gem, plate, finish: () => mergeGeometries(parts) };
}
function Part({ geometry, bright = false }: any) {
  return (
    <mesh geometry={geometry}>
      {bright ? (
        <meshBasicMaterial vertexColors />
      ) : (
        <meshStandardMaterial
          vertexColors
          metalness={0.32}
          roughness={0.46}
          flatShading
        />
      )}
    </mesh>
  );
}
function knight(
  level: number,
  plateColor: string,
  cloak: string,
  light: string,
  blade: string,
  sigil: string,
  armed: boolean,
) {
  const ranger = level === 1,
    frost = level === 2;
  const gold = frost ? "#acedff" : level === 6 ? "#c6cdff" : "#ebb662";
  const body = sculpt(),
    helm = sculpt(),
    arm = sculpt(),
    eyes = sculpt(),
    runes = sculpt();
  const { oval, gem, rod, plate } = body;
  plate(cloak, -0.36, [
    [-0.35, 0.42],
    [0.34, 0.42],
    [0.69, -1.08],
    [0.29, -0.96],
    [0.12, -1.21],
    [-0.19, -1.06],
    [-0.64, -1.23],
    [-0.55, -0.83],
    [-0.93, -1],
  ]);
  for (const s of sides) {
    const x = s * 0.23;
    rod(ink, [x, -1.16, 0], [s * 0.17, -0.22, 0], 0.145, 0.17);
    oval(ink, [x, -1.23, 0.08], 0.19, 0.125, 0.29);
    rod(plateColor, [x, -1.21, 0], [x, -0.83, 0], 0.16, 0.19);
    oval(gold, [x, -0.83, 0], 0.193, 0.045, 0.2);
    gem(silver, [x, -0.77, 0.145], 0.165, 0.2, 0.09);
    gem(gold, [x, -0.77, 0.22], 0.065, 0.095, 0.042);
    for (let i = 0; i < 3; i++)
      rod(
        i === 0 ? gold : plateColor,
        [s * 0.2, -0.59 + i * 0.09, 0],
        [s * 0.16, -0.44 + i * 0.09, 0],
        0.237,
        0.177,
      );
    rod(ink, [s * 0.41, 0.26, 0], [s * 0.54, -0.33, 0.1], 0.143);
    oval(gold, [s * 0.438, 0.155, 0], 0.265, 0.1, 0.27);
    oval(level ? plateColor : silver, [s * 0.43, 0.225, 0], 0.269, 0.2, 0.255);
    gem(gold, [s * 0.45, 0.22, 0.245], 0.091, 0.116, 0.036);
    if (level && !ranger)
      for (let j = 0; j < 2; j++)
        rod(
          gold,
          [s * (0.42 + j * 0.1), 0.32, 0],
          [s * (0.61 + j * 0.115), 0.57 - j * 0.07, -0.08],
          0.083,
          0,
        );
  }
  rod(plateColor, [0, -0.34, 0], [0, 0.245, 0], 0.303, 0.435, 12);
  for (let j = 0; j < 3; j++)
    for (const s of sides)
      rod(
        j === 2 ? gold : silver,
        [0, -0.17 + 0.112 * j, 0.34],
        [s * 0.307, -0.039 + 0.122 * j, 0.233],
        0.037,
        0.018,
      );
  oval(ink, [0, -0.278, 0], 0.366, 0.1, 0.343);
  gem(gold, [0, -0.27, 0.36], 0.12, 0.095, 0.04);
  gem(gold, [0, 0.105, 0.39], 0.15, 0.2, 0.065);
  runes.gem(light, [0, 0.105, 0.447], 0.083, 0.126, 0.044);
  oval(cloak, [0, 0.387, 0], 0.46, 0.133, 0.42);
  oval(cloak, [0, 0.45, 0], 0.4, 0.11, 0.424, 0.12);
  if (ranger) {
    // Brass compass buckler with a four-point star.
    for (const [j, c] of [gold, "#542c21", plateColor].entries())
      rod(
        c,
        [-0.56, -0.23, 0.27 + j * 0.05],
        [-0.56, -0.23, 0.33 + j * 0.05],
        0.412 - j * 0.034,
        0.412 - j * 0.034,
        32,
      );
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4,
        x = Math.sin(a),
        y = Math.cos(a);
      rod(
        j % 2 ? silver : gold,
        [-0.56, -0.23, 0.449],
        [
          -0.56 + x * (j % 2 ? 0.19 : 0.308),
          -0.23 + y * (j % 2 ? 0.19 : 0.308),
          0.449,
        ],
        0.078,
        0,
        4,
      );
      oval(gold, [-0.56 + x * 0.373, -0.23 + y * 0.373, 0.39], 0.02);
    }
    gem(ink, [-0.56, -0.23, 0.49], 0.115, 0.115, 0.06);
    runes.gem(sigil || light, [-0.56, -0.23, 0.54], 0.073, 0.073, 0.043);
  } else {
    // Kite shield with inlaid borders.
    for (const [i, c] of [gold, ink, plateColor].entries()) {
      const m = 1 - i * 0.092;
      plate(
        c,
        0.287 + i * 0.045,
        [
          [0, 0.43],
          [0.31, 0.28],
          [0.27, -0.087],
          [0, -0.46],
          [-0.27, -0.087],
          [-0.31, 0.28],
        ].map(([x, y]) => [x * m - 0.56, y * m - 0.242]),
      );
    }
    gem(gold, [-0.56, -0.23, 0.444], 0.184, 0.307, 0.048);
    runes.gem(sigil || light, [-0.56, -0.23, 0.49], 0.09, 0.18, 0.04);
  }
  if (sigil)
    for (let i = 0; i < 8; i++)
      gem(
        gold,
        [
          -0.56 + 0.22 * Math.cos((i * Math.PI) / 4),
          -0.2 + 0.22 * Math.sin((i * Math.PI) / 4),
          0.45,
        ],
        0.023,
      );
  arm.oval(plateColor, [0, 0.14, 0], 0.161, 0.223, 0.165);
  arm.oval(ink, [0, -0.028, 0.041], 0.144, 0.15, 0.147);
  arm.oval(gold, [0, 0.078, 0], 0.166, 0.041, 0.169);
  if (armed) {
    arm.rod(ink, [0, -0.27, 0.126], [0, 0.26, 0.126], 0.049);
    arm.gem(gold, [0, -0.27, 0.126], 0.074, 0.1, 0.074);
    if (frost) {
      for (const s of sides) {
        arm.plate(blade, 0.12, [
          [s * 0.024, 0.28],
          [s * 0.161, 0.478],
          [s * 0.113, 1.24],
          [s * 0.032, 1.65],
          [s * 0.042, 0.536],
        ]);
        arm.rod(
          "#edffff",
          [s * 0.128, 0.5, 0.176],
          [s * 0.033, 1.65, 0.176],
          0.018,
          0,
        );
      }
    } else {
      arm.gem(blade, [0, 0.873, 0.126], 0.111, 0.744, 0.067);
      arm.gem("#efffff", [0, 0.896, 0.184], 0.019, 0.593, 0.017);
    }
    for (const s of sides)
      arm.rod(gold, [0, 0.183, 0.126], [s * 0.227, 0.314, 0.126], 0.079, 0.017);
    arm.gem(gold, [0, 0.214, 0.164], 0.121, 0.158, 0.075);
    arm.gem(light, [0, 0.219, 0.226], 0.06, 0.09, 0.041);
  }
  helm.oval(plateColor, [0, 0.027, 0], 0.455, 0.482, 0.409);
  helm.oval(ink, [0, -0.065, 0.139], 0.422, 0.36, 0.367);
  helm.gem(gold, [0, 0.091, 0.5], 0.088, 0.176, 0.05);
  for (const s of sides) {
    helm.plate(gold, 0.46, [
      [0, 0.04],
      [s * 0.401, 0.193],
      [s * 0.386, 0.093],
      [s * 0.05, -0.013],
    ]);
    helm.plate(plateColor, 0.411, [
      [s * 0.414, 0.114],
      [s * 0.351, -0.243],
      [s * 0.143, -0.377],
      [s * 0.228, -0.164],
    ]);
    eyes.oval(light, [s * 0.168, -0.07, 0.482], 0.099, 0.047, 0.026, s * 0.31);
    helm.oval(gold, [s * 0.415, 0.015, 0], 0.076, 0.157, 0.158);
    if (frost) {
      const elbow: Point = [s * 0.654, 0.36, -0.04];
      helm.rod(plateColor, [s * 0.39, 0.035, 0], elbow, 0.156, 0.119, 5);
      helm.rod(light, elbow, [s * 0.56, 0.846, -0.24], 0.119, 0, 5);
      helm.rod(
        silver,
        [s * 0.406, -0.01, 0.02],
        [s * 0.728, 0.142, -0.22],
        0.081,
        0,
      );
    } else if (!ranger)
      for (let i = 0; i < 3; i++)
        helm.rod(
          i === 0 ? gold : silver,
          [s * 0.398, 0.04 + i * 0.063, 0],
          [s * (0.55 + 0.087 * i), 0.516 - i * 0.1, -0.146],
          0.07,
          0,
        );
    if (level === 5)
      helm.rod(
        gold,
        [s * 0.25, 0.29, 0.235],
        [s * 0.321, 0.647, 0.25],
        0.113,
        0,
      );
  }
  helm.plate(plateColor, 0.475, [
    [-0.201, -0.178],
    [0, -0.126],
    [0.201, -0.178],
    [0.142, -0.312],
    [0, -0.404],
    [-0.142, -0.312],
  ]);
  for (const s of [-1, 0, 1])
    helm.rod(
      gold,
      [s * 0.075, -0.211, 0.537],
      [s * 0.074, -0.315 + Math.abs(s) * 0.04, 0.537],
      0.012,
    );
  if (ranger) {
    helm.oval("#193e34", [0, 0.198, 0], 0.737, 0.091, 0.639, -0.075);
    helm.rod(plateColor, [0, 0.215, 0], [0.176, 0.68, -0.16], 0.504, 0.16, 12);
    helm.rod("#713719", [0, 0.25, 0], [0.043, 0.371, -0.04], 0.499, 0.414, 12);
    helm.gem(gold, [0.086, 0.312, 0.447], 0.098, 0.097, 0.031);
    helm.plate("#ff9344", 0.078, [
      [0.368, 0.32],
      [0.515, 0.665],
      [0.804, 0.859],
      [0.727, 0.618],
      [0.628, 0.573],
      [0.699, 0.576],
      [0.6, 0.453],
    ]);
    helm.rod("#ffe6a4", [0.38, 0.34, 0.14], [0.761, 0.805, 0.14], 0.02, 0.004);
  } else {
    helm.rod(
      gold,
      [0, 0.136, 0.374],
      [0, level === 5 ? 0.8 : 0.547, 0.135],
      0.115,
      0.009,
    );
    helm.gem(light, [0, 0.229, 0.403], 0.061, 0.105, 0.047);
  }
  if (level !== 6 && !frost && !ranger) {
    helm.oval(cloak, [0, 0.515, -0.176], 0.115, 0.147, 0.333);
    helm.rod(cloak, [0, 0.524, -0.36], [0, 0.197, -0.728], 0.154, 0.015);
  }
  return [body, helm, arm, eyes, runes].map((p) => p.finish());
}

function drake(color: string, stage: number, variant: number) {
  const skin = "#1c3049",
    belly = "#dde6c2",
    body = sculpt(),
    face = sculpt(),
    eyes = sculpt(),
    wing = sculpt(),
    tail = sculpt();
  body.oval(skin, [0, -0.18, 0], 0.45, 0.643, 0.48);
  body.oval(color, [0, -0.179, 0.027], 0.422, 0.619, 0.5);
  for (let i = 0; i < 5; i++)
    body.oval(belly, [0, -0.515 + i * 0.16, 0.356], 0.3, 0.148, 0.184);
  for (let j = 0; j < 7; j++)
    tail.rod(
      j % 2 ? skin : color,
      [j * 0.21, -0.48 + 0.012 * j * j, -0.27 - j * 0.122],
      [(j + 1) * 0.21, -0.48 + 0.012 * (j + 1) ** 2, -0.392 - j * 0.122],
      0.19 - j * 0.024,
      0.166 - j * 0.024,
    );
  tail.gem(gold, [1.47, 0.108, -1.124], 0.107, 0.185, 0.112);
  for (const s of sides) {
    body.oval(skin, [s * 0.36, -0.538, 0], 0.235, 0.328, 0.298);
    body.oval(color, [s * 0.397, -0.758, 0.168], 0.202, 0.143, 0.26);
    body.oval(skin, [s * 0.393, -0.126, 0.305], 0.123, 0.313, 0.133, s * 0.36);
    for (const j of [-1, 0, 1]) {
      body.rod(
        belly,
        [s * 0.396 + j * 0.083, -0.775, 0.327],
        [s * 0.396 + j * 0.083, -0.844, 0.527 - j * j * 0.038],
        0.058,
        0,
      );
      body.rod(
        gold,
        [s * 0.484 + j * 0.061, -0.353, 0.35],
        [s * 0.484 + j * 0.061, -0.478, 0.402],
        0.034,
        0,
      );
    }
  }
  face.oval(skin, [0, 0.076, 0], 0.553, 0.449, 0.489);
  face.oval(color, [0, 0.098, 0.052], 0.537, 0.428, 0.473);
  face.oval(belly, [0, -0.188, 0.413], 0.343, 0.144, 0.31);
  face.oval(ink, [0, -0.136, 0.475], 0.351, 0.128, 0.324);
  face.oval(color, [0, -0.044, 0.467], 0.375, 0.167, 0.344);
  for (const s of sides) {
    face.oval(ink, [s * 0.159, -0.005, 0.758], 0.044, 0.028, 0.025);
    face.rod(
      belly,
      [s * 0.231, -0.14, 0.678],
      [s * 0.229, -0.268, 0.68],
      0.043,
      0,
    );
    face.rod(
      gold,
      [s * 0.294, 0.302, -0.139],
      [s * 0.494, 0.617, -0.387],
      0.133,
      0.071,
    );
    face.rod(
      belly,
      [s * 0.494, 0.617, -0.387],
      [s * (0.58 + variant * 0.034), 0.75 + stage * 0.045, -0.663],
      0.074,
      0,
    );
    face.rod(
      skin,
      [s * 0.417, 0.117, 0.06],
      [s * 0.806, 0.373, -0.277],
      0.166,
      0,
    );
    for (let j = 0; j < 1 + Math.floor(stage / 2); j++)
      face.rod(
        j % 2 ? gold : color,
        [s * 0.421, 0.113 - j * 0.075, 0],
        [s * 0.72, 0.097 - j * 0.153, -0.123],
        0.093,
        0,
      );
    eyes.oval(ink, [s * 0.311, 0.13, 0.39], 0.171, 0.167, 0.113);
    eyes.oval("#ffcf59", [s * 0.305, 0.13, 0.443], 0.123, 0.135, 0.082);
    eyes.oval(ink, [s * 0.298, 0.125, 0.512], 0.05, 0.116, 0.019);
    eyes.oval("white", [s * 0.271, 0.181, 0.531], 0.026);
    face.rod(
      skin,
      [s * 0.128, 0.234, 0.464],
      [s * 0.471, 0.344, 0.243],
      0.055,
      0.092,
    );
  }
  if (stage >= 2) face.gem(gold, [0, 0.33, 0.44], 0.108, 0.181, 0.061);
  if (stage >= 4) face.gem("#ffffff", [0, 0.33, 0.49], 0.062, 0.121, 0.043);
  const tips = [
    [0, -0.356],
    [0.545, -0.507],
    [1.085, -0.282],
    [1.486, 0.026],
    [1.762, 0.654],
  ];
  for (let j = 0; j < tips.length; j++) {
    const [x, y] = tips[j];
    wing.rod(skin, [0.694, 1, 0.02], [x, y, 0], 0.058, 0.012);
    if (j) {
      const [u, v] = tips[j - 1];
      wing.plate(
        new T.Color(color).multiplyScalar(0.24 + j * 0.097).getStyle(),
        -0.046,
        [
          [0.694, 1],
          [u, v],
          [(x + u) / 2, (y + v) / 2 + 0.164],
          [x, y],
        ],
        0.015,
      );
    }
  }
  wing.rod(skin, [0, 0, 0], [0.694, 1, 0], 0.097, 0.063);
  wing.rod(gold, [0.694, 1, 0], [0.762, 1.268, 0.034], 0.064, 0);
  wing.rod(skin, [0.694, 1, 0], [1.762, 0.654, 0], 0.085, 0.013);
  return [body, face, eyes, wing, tail].map((p) => p.finish());
}
function Dragon({
  color,
  stage,
  variant = 0,
  still = false,
  defeated = false,
  cast = 0,
}: any) {
  const [body, face, eyes, wing, tail] = useMemo(
    () => drake(color, stage, variant),
    [color, stage, variant],
  );
  const root = useRef<T.Group>(null),
    head = useRef<T.Group>(null),
    lids = useRef<T.Group>(null),
    wings = useRef<T.Group>(null),
    tip = useRef<T.Group>(null);
  const size = 0.63 + stage * 0.055;
  useFrame(({ clock }) => {
    if (still) return;
    const t = clock.elapsedTime,
      strike = cast
        ? Math.max(
            0,
            1 - Math.abs((performance.now() - cast) / 1000 - 0.51) * 5,
          )
        : 0;
    root.current.position.y = 0.095 * Math.sin(t * 2.8);
    root.current.rotation.x = -strike * 0.43;
    root.current.rotation.y = 0.24 * Math.sin(t * 1.47);
    head.current.rotation.z = 0.091 * Math.cos(t * 1.88);
    head.current.rotation.x = 0.078 * Math.sin(t * 3);
    lids.current.scale.y = t % 4.2 < 0.134 ? 0.035 : 1;
    tip.current.rotation.y = 0.49 * Math.sin(t * 2.42);
    wings.current.children.forEach(
      (w, i) => (w.rotation.z = sides[i] * (0.03 + 0.38 * Math.sin(t * 4.16))),
    );
  });
  return (
    <group rotation-x={defeated ? 0.36 : 0} scale={defeated ? 0.72 : 1}>
      <group ref={root}>
        <Part geometry={body} />
        <group ref={head} position={[0, 0.484, 0.269]}>
          <Part geometry={face} />
          <group ref={lids} visible={!defeated}>
            <Part geometry={eyes} bright />
          </group>
        </group>
        <group ref={tip}>
          <Part geometry={tail} />
        </group>
        <group ref={wings}>
          {sides.map((s) => (
            <group
              key={s}
              position={[s * 0.254, 0.048, -0.156]}
              rotation-y={s * 0.35}
              scale={[s * size, size, size]}
            >
              <Part geometry={wing} />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}

// Local additive falloff keeps the portal luminous without a full-screen bloom pass.
function Radiance({ color, ring = false }: any) {
  const uniforms = useMemo(
    () => ({
      tint: { value: new T.Color(color) },
      radius: { value: ring ? 0.94 : 0 },
    }),
    [color, ring],
  );
  if (db.graphics === "Low") return null;
  return (
    <mesh>
      <planeGeometry args={[3, 3]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        side={T.DoubleSide}
        blending={T.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`varying vec2 coord;
 void main(){coord=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`}
        fragmentShader={`varying vec2 coord;
 uniform vec3 tint;
 uniform float radius;
 void main(){
 float d=abs(length(coord)-radius);
 float a=.49*exp(-21.0*d)+.26*exp(-7.0*d);
 gl_FragColor=vec4(tint,a);
 }`}
      />
    </mesh>
  );
}
export function Portal({ color, still = false }: any) {
  const ring = useRef<T.Group>(null);
  const glyphs = useMemo(() => {
    const b = sculpt();
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24,
        x = Math.cos(a),
        y = Math.sin(a),
        d = i % 6 ? 1.04 : 1.123;
      b.rod(
        i % 6 ? color : gold,
        [x * 0.947, y * 0.947, 0],
        [x * d, y * d, 0],
        i % 6 ? 0.006 : 0.024,
        0.003,
      );
      if (!(i % 6)) b.gem(gold, [x * 0.88, y * 0.88, 0], 0.037);
    }
    return b.finish();
  }, [color]);
  useFrame(({ clock }) => {
    if (!still) ring.current.rotation.z = clock.elapsedTime * 0.126;
  });
  return (
    <group ref={ring}>
      <Radiance color={color} ring />
      <Part geometry={glyphs} bright />
      {[1, 0.94, 0.84].map((r, i) => (
        <mesh key={r}>
          <torusGeometry args={[r, i === 1 ? 0.017 : 0.005, 6, 72]} />
          <meshBasicMaterial color={i === 2 ? gold : color} />
        </mesh>
      ))}
      <mesh>
        <ringGeometry args={[0.84, 1, 72]} />
        <meshBasicMaterial
          transparent
          opacity={0.16}
          color={color}
          side={T.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
function Spell({ id, start, low }: any) {
  const fx = useRef<T.Group>(null),
    bolt = useRef<T.Group>(null),
    burst = useRef<T.Group>(null),
    lamp = useRef<T.PointLight>(null);
  const color = magic[id].color;
  const ray = useMemo(() => {
    const m = sculpt();
    if (id === 2) {
      for (const s of sides)
        for (let j = 0; j < 7; j++)
          m.rod(
            color,
            [s * (j % 2 ? 0.27 : 0.05), j * 0.38, 0.5],
            [s * (j % 2 ? 0.05 : 0.27), (j + 1) * 0.38, 0.5],
            0.041,
            0.022,
          );
    } else if (id === 1) {
      for (const s of [-1, 0, 1])
        m.gem(color, [s * 0.29, s * 0.18, 0], 0.074, 0.12, 0.741);
    } else m.oval(color, [0, 0, 0], id === 3 ? 0.42 : 0.21);
    return m.finish();
  }, [id]);
  useFrame(() => {
    const t = (performance.now() - start) / 1e3;
    fx.current.visible = t < 1.67;
    if (t > 1.67) return;
    bolt.current.visible = t < 0.59;
    bolt.current.position.set(
      0,
      id === 2 ? Math.max(0, 2 - t * 5) : 0,
      id === 2 ? 0 : 3.3 - 6 * t,
    );
    const p = Math.max(0, t - 0.422);
    burst.current.scale.setScalar(0.001 + p * (id === 3 ? 3.8 : 2.55));
    lamp.current.intensity = low
      ? 0
      : Math.max(0, 13 - 17 * Math.abs(t - 0.48));
    burst.current.children.forEach(
      (m: any) => (m.material.opacity = Math.max(0, 1 - p)),
    );
  });
  return (
    <group ref={fx}>
      <group ref={bolt}>
        <Radiance color={color} />
        <Part geometry={ray} bright />
      </group>
      <pointLight position={[0, 0.2, 1.5]} color={color} ref={lamp} />
      <group ref={burst} position={[0, 0, 0.7]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[i * 0.78, 0, 0]}>
            <torusGeometry args={[1, 0.018, 6, 48]} />
            <meshBasicMaterial transparent color={color} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
function MoonRegalia({ still, aura, accent }: any) {
  const wings = useRef<T.Group>(null),
    moon = useRef<T.Group>(null),
    sky = useRef<T.Group>(null);
  const [shards, veins, crescent, stars] = useMemo(() => {
    const crystal = sculpt(),
      lines = sculpt(),
      halo = sculpt(),
      dust = sculpt();
    // Each crystal has a deep violet base and a luminous split facet.
    const tips = [
      [1.16, 1.42],
      [1.53, 1.15],
      [1.68, 0.73],
      [1.65, 0.28],
      [1.52, -0.19],
      [1.28, -0.58],
      [0.98, -0.89],
    ];
    tips.forEach(([x, y], i) => {
      const a: Point = [0.24 + i * 0.047, 0.21 - i * 0.077, 0],
        b: Point = [x, y, -0.18];
      const mid: Point = [
        x * 0.55 + a[0] * 0.45,
        y * 0.55 + a[1] * 0.45,
        -0.09,
      ];
      crystal.rod("#472592", a, mid, 0.018, 0.133, 4);
      crystal.rod(i % 2 ? "#9960fa" : "#608cff", mid, b, 0.133, 0.004, 4);
      lines.rod(
        i % 2 ? accent : "#fcdeff",
        [mid[0], mid[1], 0.045],
        b,
        0.027,
        0,
        5,
      );
      lines.gem("#e4fbff", [x * 1.07, y * 1.07, -0.18], 0.023, 0.05, 0.023);
    });
    for (let i = 0; i < 32; i++) {
      const arc = (j: number): Point => [
        0.52 * Math.sin(j * 0.123 - 1.968),
        -0.29 * Math.cos(j * 0.123 - 1.968),
        0,
      ];
      const width = (j: number) => 0.061 * Math.sin((Math.PI * j) / 32);
      halo.rod("#cdfbff", arc(i), arc(i + 1), width(i), width(i + 1));
    }
    halo.gem(accent, [0, -0.021, 0], 0.061, 0.168, 0.06);
    halo.gem("#ffffff", [0, -0.021, 0], 0.128, 0.028, 0.033);
    for (let i = 0; i < 26; i++) {
      const t = i * 2.4,
        r = 1.41 + 0.38 * Math.sin(17 * i) ** 2;
      const p: Point = [
        r * Math.cos(t),
        0.19 + r * Math.sin(t),
        -0.4 + 0.44 * Math.sin(i),
      ];
      dust.gem(i % 2 ? "#c5a4ff" : accent, p, 0.019, 0.068, 0.019);
      dust.gem("#ffffff", p, 0.045, 0.012, 0.014);
    }
    return [crystal, lines, halo, dust].map((m) => m.finish());
  }, [accent]);
  useFrame(({ clock }) => {
    if (still) return;
    const t = clock.elapsedTime;
    wings.current.children.forEach((w, i) => {
      w.rotation.y = sides[i] * (0.17 + 0.16 * Math.sin(t * 1.62));
      w.rotation.z = sides[i] * 0.054 * Math.sin(t * 1.62);
    });
    moon.current.position.y = 1.75 + 0.046 * Math.sin(t * 2);
    if (sky.current) sky.current.rotation.z = t * 0.121;
  });
  return (
    <>
      <group ref={wings} position={[0, 0.015, -0.41]}>
        {sides.map((s) => (
          <group key={s} scale-x={s}>
            <Part geometry={shards} />
            <Part geometry={veins} bright />
          </group>
        ))}
      </group>
      <group ref={moon} position={[0, 1.75, 0]}>
        <Part geometry={crescent} bright />
        {aura && <Radiance color={accent} />}
      </group>
      {aura && (
        <group ref={sky}>
          <Part geometry={stars} bright />
          {db.graphics !== "Low" && (
            <pointLight
              position={[0, 0.32, -0.14]}
              color="#b457ff"
              intensity={3.2}
              distance={2.4}
            />
          )}
        </group>
      )}
    </>
  );
}

function Warrior({ preview, still, stage }: any) {
  const { level, gear, accent, plate, scarf } = appearance(preview);
  const blade = gear.blade
    ? tint(topics.indexOf(gear.blade))
    : level >= 2
      ? accent
      : silver;
  const sigil = gear.sigil ? tint(topics.indexOf(gear.sigil)) : "";
  const [body, helm, arm, eyes, runes] = useMemo(
    () =>
      knight(
        level,
        plate,
        scarf || "#bd2644",
        accent,
        blade,
        sigil,
        gear.weapon !== false,
      ),
    [level, plate, scarf, accent, blade, sigil, gear.weapon],
  );
  const root = useRef<T.Group>(null),
    head = useRef<T.Group>(null),
    hand = useRef<T.Group>(null),
    gaze = useRef<T.Group>(null);
  const win = reaction.includes("win"),
    start = useMemo(() => performance.now(), [reaction]);
  useFrame(({ clock }) => {
    if (still) return;
    const t = clock.elapsedTime,
      u = (performance.now() - start) / 1000;
    head.current.rotation.y = Math.sin(t * 1.22) * 0.21;
    head.current.rotation.x = 0.04 * Math.sin(t * 2.3);
    gaze.current.scale.y = t % 5 < 0.11 ? 0.025 : 1;
    hand.current.rotation.z =
      win || reaction === "wave"
        ? -0.19 + 0.14 * Math.cos(t * 7)
        : -0.69 + 0.029 * Math.sin(t * 2);
    root.current.rotation.y =
      -0.18 +
      Math.sin(t * 0.93) * 0.079 +
      (win ? Math.min(u, 1) * Math.PI * 2 : 0);
    root.current.position.y = win
      ? 0.34 * Math.sin(Math.min(Math.PI, u * 3.14))
      : 0;
  });
  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 4) reactTo("wave");
      }}
    >
      {gear.aura !== false && level >= 3 && level !== 6 && (
        <group position={[0, 0.57, -0.56]} scale={level > 3 ? 1.38 : 1}>
          <Portal color={accent} still={still} />
        </group>
      )}
      <group ref={root} rotation-y={-0.18}>
        {level === 6 && (
          <MoonRegalia
            still={still}
            aura={gear.aura !== false}
            accent={accent}
          />
        )}
        <Part geometry={body} />
        <Part geometry={runes} bright />
        <group ref={head} position={[0, 0.865, 0]}>
          <Part geometry={helm} />
          <group ref={gaze}>
            <Part geometry={eyes} bright />
          </group>
        </group>
        <group ref={hand} position={[0.59, -0.266, 0.23]} rotation-z={-0.69}>
          <Part geometry={arm} />
        </group>
      </group>
      <group
        position={level === 6 ? [-1.22, -0.46, 0.33] : [-1.025, 0.63, 0.016]}
        rotation-y={0.55}
        scale={0.274 + stage * 0.017}
      >
        <Dragon color={accent} stage={stage} still={still} />
      </group>
      {win && !still && (
        <Spell id={bond().spell} start={start} low={db.graphics === "Low"} />
      )}
    </group>
  );
}
function Guardian({ index, cast, still, defeated }: any) {
  const root = useRef<T.Group>(null);
  const { shapes, glow } = monsters[index];
  const parts = useMemo(() => {
    const batches = new Map<
      string,
      { joint: number; lit: boolean; model: ReturnType<typeof sculpt> }
    >();
    for (const { joint, c, p, v, kind, r, end } of shapes) {
      const lit = c === glow || c === "#ffffff",
        key = joint + ":" + lit;
      if (!batches.has(key)) batches.set(key, { joint, lit, model: sculpt() });
      const { model } = batches.get(key);
      if (kind === "rod") model.rod(c, p, v, r, end);
      else if (kind === "oval") model.oval(c, p, ...v, r);
      else model.gem(c, p, ...v);
    }
    return [...batches.values()].map(({ joint, lit, model }) => ({
      joint,
      lit,
      geometry: model.finish(),
    }));
  }, [shapes, glow]);
  useFrame(({ clock }) => {
    if (still || defeated) return;
    const t = clock.elapsedTime,
      hit = cast
        ? Math.max(
            0,
            1 - 5 * Math.abs((performance.now() - cast) / 1000 - 0.49),
          )
        : 0;
    const g = root.current;
    g.position.y = 0.064 * Math.sin(t * 2.11 + index);
    g.rotation.y = -0.15 + 0.17 * Math.sin(t * 1.25);
    g.rotation.x = -hit * 0.36;
    g.children.forEach((child, i) => {
      const s = parts[i].joint;
      if (!s) return;
      child.rotation.z = s * 0.069 * Math.sin(t * 3.4);
      child.rotation.y = s * 0.128 * Math.cos(t * 3.4);
    });
  });
  return (
    <group scale={defeated ? 0.83 : 0.995} rotation-x={defeated ? 0.23 : 0}>
      <group ref={root} rotation-y={-0.15}>
        {parts.map(({ lit, geometry }, i) => (
          <Part key={i} geometry={geometry} bright={lit} />
        ))}
      </group>
    </group>
  );
}

export function Legend({
  kind,
  index = 0,
  preview,
  still,
  defeated,
  cast,
  compact,
}: any) {
  const { stage, spell } = bond(preview),
    color = kind === "boss" ? monsters[index].glow : appearance(preview).accent;
  if (kind === "hero")
    return <Warrior preview={preview} stage={stage} still={still} />;
  const boss = kind === "boss";
  return (
    <group position={[0, boss ? 0 : -0.09, 0]}>
      {boss && !compact && (
        <group position={[0, 0, -0.97]} scale={1.72}>
          <Portal color={color} still={still} />
        </group>
      )}
      {boss ? (
        <Guardian
          key={index}
          index={index}
          still={still}
          defeated={defeated}
          cast={cast}
        />
      ) : (
        <group scale={0.763} rotation-y={0.23}>
          <Dragon color={color} stage={stage} still={still} />
        </group>
      )}
      {!!cast && !still && (
        <Spell id={spell} start={cast} low={db.graphics === "Low"} />
      )}
    </group>
  );
}

// The topic seeds the same skyline every visit, independent of the solve count.
export function Skykeep({ index, still, active }: any) {
  const color = tint(index);
  const city = useMemo(() => {
    const m = sculpt();
    for (let j = 0; j < 7; j++) {
      const x = (j - 3) * 0.423,
        z = 0.19 * Math.abs(j - 3) - 1.32;
      const h = 0.32 + (((index + 5) * (j + 2) * 13) % 23) / 27;
      const roof = 0.14 + ((index + j * 7) % 5) * 0.053;
      m.rod("#374564", [x, 0.08, z], [x, h, z], 0.215, 0.166, 6);
      m.rod(gold, [x, h - 0.052, z], [x, h, z], 0.187, 0.19, 6);
      m.rod(color, [x, h, z], [x, h + roof, z], 0.198, 0, 6);
      m.gem("#ffe299", [x, h - 0.167, z + 0.155], 0.026, 0.055, 0.024);
    }
    for (let i = 0; i < 11; i++) {
      const x = Math.cos(i * 2.4) * 1.36,
        z = Math.sin(i * 2.4) * 1.36;
      m.rod(
        i % 2 ? "#314565" : "#263350",
        [x, -0.125, z],
        [x * 0.83, -0.45 - (((i + index) * 5) % 11) * 0.083, z * 0.83],
        0.31,
        0,
        5,
      );
    }
    return m.finish();
  }, [index]);
  const feathers = useMemo(() => {
    const m = sculpt();
    for (let j = 0; j < 6; j++) {
      const x = 0.075 - 0.061 * j;
      m.rod(
        j < 2 ? gold : color,
        [0.07, 0, 0.022],
        [x - 0.039 * j, 0.117 - j * 0.017, 0.587 - j * 0.048],
        0.066,
        0,
      );
    }
    return m.finish();
  }, [color]);
  const bird = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    if (!bird.current || still) return;
    const t = clock.elapsedTime;
    bird.current.position.set(
      2.06 * Math.sin(t * 0.63),
      1.94 + 0.18 * Math.sin(t * 2),
      1.7 * Math.cos(t * 0.63),
    );
    bird.current.rotation.y = t * 0.63;
    bird.current.children.forEach((m, i) => {
      if (i < 2) m.rotation.x = sides[i] * Math.sin(t * 7) * 0.76;
    });
  });
  return (
    <>
      <Part geometry={city} />
      {active && (
        <group ref={bird} position={[1.72, 1.79, 0.2]}>
          {sides.map((s) => (
            <group key={s} scale-z={s}>
              <Part geometry={feathers} bright />
            </group>
          ))}
          <mesh scale={[0.21, 0.084, 0.089]}>
            <octahedronGeometry />
            <meshBasicMaterial color="#ffdc74" />
          </mesh>
          <mesh position={[0.166, 0.075, 0]} scale={[0.112, 0.079, 0.081]}>
            <octahedronGeometry />
            <meshBasicMaterial color="#fff2cd" />
          </mesh>
          {[-1, 0, 1].map((i) => (
            <mesh
              key={i}
              position={[-0.316, 0, i * 0.06]}
              rotation-y={i * 0.18}
              scale={[i ? 0.266 : 0.401, 0.037, 0.043]}
            >
              <octahedronGeometry />
              <meshBasicMaterial color={i ? color : gold} />
            </mesh>
          ))}
        </group>
      )}
    </>
  );
}
