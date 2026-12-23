import React, { memo, useEffect, useRef } from "react";
import { guardians } from "./store";

type V = [number, number, number];
type Shape = {
  kind: "oval" | "gem" | "rod";
  c: string;
  p: V;
  v: V;
  r: number;
  end: number;
  joint: number;
};
const black = "#101326",
  gold = "#f8bf58",
  bone = "#fff0bf",
  steel = "#7285ab",
  snow = "#ffffff",
  wood = "#805139",
  blood = "#dd3058";
const sides = [-1, 1];
function design(name: string) {
  const shapes: Shape[] = [];
  let joint = 0,
    species = "",
    glow = "",
    skin = "";
  function theme(title: string, a: string, b: string) {
    species = title;
    glow = a;
    skin = b;
  }
  function oval(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    r = 0,
  ) {
    shapes.push({
      kind: "oval",
      c,
      p: [x, y, z],
      v: [w, h, d],
      r,
      end: 0,
      joint,
    });
  }
  function gem(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) {
    shapes.push({
      kind: "gem",
      c,
      p: [x, y, z],
      v: [w, h, d],
      r: 0,
      end: 0,
      joint,
    });
  }
  function rod(c: string, p: V, v: V, r: number, end = r) {
    shapes.push({ kind: "rod", c, p, v, r, end, joint });
  }
  function path(c: string, points: V[], r: number, end = r) {
    points
      .slice(1)
      .forEach((v, i) =>
        rod(c, points[i], v, r, i === points.length - 2 ? end : r),
      );
  }
  function mirror(fn: (s: number) => void) {
    sides.forEach(fn);
  }
  function fins(fn: (s: number) => void) {
    mirror((s) => {
      joint = s;
      fn(s);
      joint = 0;
    });
  }
  function circle(n: number, fn: (x: number, y: number, i: number) => void) {
    for (let i = 0; i < n; i++) {
      const t = (i * 2 * Math.PI) / n;
      fn(Math.sin(t), Math.cos(t), i);
    }
  }
  function eye(x: number, y: number, z: number, w: number, c = glow) {
    oval(black, x, y, z, w, w, 0.44 * w);
    oval(c, x, y, z + 0.28 * w, w * 0.8, w * 0.8, w * 0.32);
    oval(black, x, y, z + 0.57 * w, w * 0.245, w * 0.62, w * 0.12);
    oval(snow, x - 0.22 * w, y + 0.31 * w, z + 0.69 * w, w * 0.127);
  }
  function mask(x: number, y: number, z: number, k: number, c = skin) {
    oval(c, x, y, z, 0.51 * k, 0.49 * k, 0.43 * k);
    oval(black, x, y - 0.05 * k, z + 0.18 * k, 0.415 * k, 0.337 * k, 0.36 * k);
    mirror((s) => {
      oval(
        glow,
        x + s * 0.171 * k,
        y - 0.04 * k,
        z + 0.516 * k,
        0.119 * k,
        0.05 * k,
        0.045 * k,
        0.32 * s,
      );
      rod(
        gold,
        [x + s * 0.024 * k, y + 0.05 * k, z + 0.54 * k],
        [x + s * 0.425 * k, y + 0.24 * k, z + 0.31 * k],
        0.034 * k,
        0.048 * k,
      );
    });
    gem(glow, x, y + 0.24 * k, z + 0.403 * k, 0.069 * k, 0.128 * k, 0.056 * k);
  }
  function claws(x: number, y: number, z: number, k = 1) {
    oval(skin, x, y, z, 0.275 * k, 0.31 * k, 0.26 * k);
    for (let i = -1; i <= 1; i++)
      rod(
        bone,
        [x + i * 0.135 * k, y - 0.12 * k, z + 0.15 * k],
        [x + i * 0.168 * k, y - 0.417 * k, z + 0.224 * k],
        0.069 * k,
        0,
      );
  }
  function wings(s: number, c: string, tips: number[][], x = 0.33, y = 0.06) {
    tips.forEach(([u, v], j) => {
      const a: V = [s * x, y - j * 0.098, -0.38],
        b: V = [s * (u + x) * 0.5, (y + v) * 0.5 - j * 0.05, -0.32];
      rod(c, a, b, 0.078, 0.196);
      rod(j % 2 ? glow : c, b, [s * u, v, -0.24], 0.196, 0);
      rod(gold, a, [s * u, v, -0.205], 0.029, 0.008);
    });
  }
  function royal(y: number, k = 1) {
    rod(gold, [0, y, 0], [0, y + 0.153 * k, 0], 0.492 * k, 0.557 * k);
    for (let i = -2; i <= 2; i++) {
      const h = y + (0.69 - 0.105 * Math.abs(i)) * k;
      rod(
        gold,
        [i * 0.178 * k, y + 0.086 * k, 0.19 * k],
        [i * 0.277 * k, h, 0.21 * k],
        0.143 * k,
        0,
      );
      gem(glow, i * 0.277 * k, h, 0.21 * k, 0.05 * k, 0.081 * k, 0.052 * k);
    }
  }
  function giant() {
    rod(skin, [0, -0.56, 0], [0, 0.405, 0], 0.426, 0.742);
    mirror((s) => {
      rod(black, [s * 0.32, -0.46, 0], [s * 0.4, -1.16, 0], 0.255);
      oval(skin, s * 0.413, -1.135, 0.104, 0.38, 0.242, 0.426);
      gem(gold, s * 0.36, -0.861, 0.225, 0.187, 0.252, 0.103);
      rod(steel, [s * 0.69, 0.303, 0], [s * 0.992, -0.294, 0], 0.216);
      oval(skin, s * 0.774, 0.284, 0, 0.42, 0.395, 0.381);
    });
    fins((s) => claws(1.04 * s, -0.477, 0.158, 1.19));
    gem(black, 0, -0.062, 0.551, 0.37, 0.479, 0.19);
    gem(glow, 0, -0.062, 0.705, 0.205, 0.305, 0.104);
  }
  function spirit() {
    rod(skin, [0, -0.89, 0], [0, 0.418, 0], 0.164, 0.657);
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.165;
      path(
        i % 2 ? skin : black,
        [
          [x, 0.062, 0.2],
          [x * 1.32, -0.655, 0.118],
          [x * 1.38 + 0.198, -1.46 + Math.abs(x), 0.08],
        ],
        0.139,
        0,
      );
    }
    mask(0, 0.618, 0, 1.27);
    fins((s) => {
      rod(skin, [s * 0.443, 0.248, 0], [s * 0.941, -0.181, 0.17], 0.164, 0.095);
      claws(s * 0.989, -0.108, 0.24, 0.79);
    });
    gem(gold, 0, 0.078, 0.57, 0.171, 0.235, 0.094);
    gem(glow, 0, 0.078, 0.65, 0.099, 0.131, 0.066);
  }
  function head(x: number, y: number, z: number, k: number) {
    oval(skin, x, y, z, 0.43 * k, 0.397 * k, 0.419 * k);
    oval(
      black,
      x,
      y - 0.159 * k,
      z + 0.362 * k,
      0.351 * k,
      0.161 * k,
      0.246 * k,
    );
    oval(skin, x, y - 0.076 * k, z + 0.384 * k, 0.369 * k, 0.12 * k, 0.287 * k);
    mirror((s) => {
      rod(
        bone,
        [x + s * 0.25 * k, y + 0.191 * k, z],
        [x + s * 0.474 * k, y + 0.553 * k, z - 0.16 * k],
        0.1 * k,
        0,
      );
      oval(
        glow,
        x + s * 0.199 * k,
        y + 0.093 * k,
        z + 0.365 * k,
        0.124 * k,
        0.063 * k,
        0.06 * k,
        s * 0.41,
      );
      oval(black, x + s * 0.132 * k, y - 0.046 * k, z + 0.644 * k, 0.035 * k);
      rod(
        bone,
        [x + s * 0.204 * k, y - 0.14 * k, z + 0.58 * k],
        [x + s * 0.181 * k, y - 0.347 * k, z + 0.57 * k],
        0.048 * k,
        0,
      );
    });
  }
  function coils(points: V[], r: number) {
    points.slice(1).forEach((p, i) => {
      const a = points[i];
      rod(skin, a, p, r);
      oval(skin, ...a, r);
      rod(
        i % 2 ? gold : glow,
        a,
        [
          a[0] * 0.87 + p[0] * 0.13,
          a[1] * 0.87 + p[1] * 0.13,
          a[2] * 0.87 + p[2] * 0.13,
        ],
        r * 1.034,
      );
    });
  }
  function insect() {
    oval(skin, 0, -0.164, -0.112, 0.655, 0.918, 0.55);
    oval(black, 0, 0.427, 0.214, 0.491, 0.38, 0.44);
    mirror((s) => {
      for (let j = 0; j < 3; j++)
        path(
          j === 1 ? gold : skin,
          [
            [s * 0.39, 0.162 - j * 0.291, 0],
            [s * 1.048, 0.537 - j * 0.535, 0],
            [s * 1.387, 0.166 - j * 0.606, 0.193],
          ],
          0.095,
          0.012,
        );
      eye(s * 0.2, 0.48, 0.597, 0.14);
      rod(
        bone,
        [s * 0.205, 0.248, 0.498],
        [s * 0.125, -0.103, 0.645],
        0.081,
        0,
      );
    });
  }
  function drake() {
    oval(skin, 0, -0.294, 0, 0.49, 0.723, 0.516);
    for (let i = 0; i < 5; i++)
      oval(
        i % 2 ? gold : bone,
        0,
        -0.721 + i * 0.171,
        0.391,
        0.31,
        0.137,
        0.155,
      );
    mirror((s) => claws(s * 0.403, -0.837, 0.11, 0.824));
    head(0, 0.482, 0.065, 1.32);
  }
  switch (name) {
    case "Array Titan":
      theme("Basalt cyclops", "#62ffdf", "#415675");
      giant();
      for (let i = -2; i <= 2; i++) {
        const h = 1.41 - 0.21 * Math.abs(i);
        rod(skin, [i * 0.372, 0.29, -0.25], [i * 0.372, h, -0.25], 0.232);
        gem(glow, i * 0.372, h, -0.25, 0.134, 0.189, 0.134);
      }
      oval(skin, 0, 0.623, 0.049, 0.578, 0.531, 0.519);
      eye(0, 0.673, 0.523, 0.336);
      break;
    case "Hash Wraith":
      theme("Soul collector", "#86ffb5", "#49347e");
      spirit();
      mirror((s) => {
        path(
          black,
          [
            [s * 0.388, 0.84, 0],
            [s * 0.721, 1.13, 0],
            [s * 0.561, 1.51, 0],
          ],
          0.11,
          0,
        );
        for (let j = 0; j < 3; j++)
          gem(
            glow,
            s * (1.07 + 0.122 * j),
            0.367 + j * 0.284,
            0,
            0.103,
            0.175,
            0.126,
          );
      });
      break;
    case "Twin Lancers":
      theme("Dusk and dawn riders", "#ffcd6a", "#3a539a");
      fins((s) => {
        const c = s < 0 ? skin : "#ac345a";
        rod(
          c,
          [s * 0.719, -0.929, -0.056],
          [s * 0.484, 0.105, 0],
          0.386,
          0.318,
        );
        mask(s * 0.496, 0.49, 0, 0.881, c);
        rod(c, [s * 0.51, 0.81, 0], [s * 0.977, 1.308, -0.19], 0.133, 0);
        rod(gold, [s * 0.783, -1.32, 0.28], [s * 1.234, 0.798, 0.28], 0.046);
        gem(snow, s * 1.234, 0.971, 0.28, 0.132, 0.414, 0.074);
        oval(steel, s * 0.993, -0.159, 0.271, 0.148);
        gem(gold, s * 0.486, -0.285, 0.352, 0.145, 0.327, 0.076);
      });
      break;
    case "Window Watcher":
      theme("All-seeing void eye", "#ff86da", "#553284");
      oval(skin, 0, 0, 0, 0.883);
      eye(0, 0, 0.418, 0.779);
      circle(9, (x, y, i) => {
        path(
          skin,
          [
            [x * 0.53, y * 0.53, 0],
            [x * 1.056 - y * 0.216, y * 1.056 + x * 0.216, 0],
            [x * 1.324, y * 1.324, 0.181],
          ],
          0.084,
        );
        eye(x * 1.324, y * 1.324, 0.181, 0.166, i % 2 ? glow : gold);
      });
      break;
    case "Prefix Oracle":
      theme("Moon owl", "#88edff", "#5260a5");
      oval(skin, 0, -0.238, 0, 0.678, 0.94, 0.61);
      for (let i = -1; i <= 1; i++)
        gem(bone, i * 0.236, -0.538, 0.56, 0.154, 0.428, 0.1);
      mirror((s) => {
        oval(bone, s * 0.322, 0.418, 0.189, 0.427, 0.502, 0.354);
        eye(s * 0.31, 0.474, 0.492, 0.25);
        rod(skin, [s * 0.384, 0.708, 0], [s * 0.763, 1.22, 0], 0.224, 0);
      });
      gem(gold, 0, 0.128, 0.544, 0.158, 0.253, 0.193);
      fins((s) =>
        wings(s, skin, [
          [1.42, 0.411],
          [1.326, -0.235],
          [1.071, -0.821],
          [0.702, -1.243],
        ]),
      );
      gem(glow, 0, 1.202, 0, 0.124, 0.241, 0.136);
      break;
    case "Binary Search Sentinel":
      theme("Two-faced sphinx", "#f5a068", "#584a78");
      oval(skin, 0, -0.535, 0, 0.84, 0.612, 0.602);
      mirror((s) => {
        mask(s * 0.409, 0.42, 0, 0.92, s > 0 ? gold : steel);
        claws(0.475 * s, -0.89, 0.39);
        rod(gold, [s * 0.52, 0.591, 0], [s * 0.781, 1.13, -0.18], 0.191, 0);
      });
      fins((s) =>
        wings(s, bone, [
          [1.51, 1.045],
          [1.496, 0.341],
          [1.327, -0.204],
        ]),
      );
      break;
    case "Boundary Knight":
      theme("Iron paladin", "#80d5ff", "#334884");
      giant();
      mask(0, 0.753, 0, 0.91);
      mirror((s) => {
        rod(gold, [s * 0.48, 0.422, 0], [s * 0.788, 1.037, 0], 0.124, 0);
        gem(glow, s * 1.071, -0.009, 0.464, 0.118, 1.191, 0.089);
        rod(
          gold,
          [0.763 * s, -0.514, 0.466],
          [1.361 * s, -0.514, 0.466],
          0.056,
        );
      });
      oval(blood, 0, 1.197, 0, 0.132, 0.355, 0.18);
      break;
    case "Gear Golem":
      theme("Clockwork automaton", "#ff9a47", "#916044");
      giant();
      circle(12, (x, y) =>
        rod(
          gold,
          [x * 0.74, 0.418 + y * 0.74, -0.141],
          [x * 1.046, 0.418 + y * 1.046, -0.141],
          0.127,
        ),
      );
      oval(gold, 0, 0.424, 0, 0.831, 0.831, 0.258);
      oval(black, 0, 0.424, 0.235, 0.594, 0.594, 0.167);
      mirror((s) => eye(0.243 * s, 0.54, 0.421, 0.17));
      circle(8, (x, y) =>
        oval(steel, x * 0.699, 0.418 + y * 0.699, 0.175, 0.06),
      );
      break;
    case "Sweep Specter":
      theme("Harvest reaper", "#cbff8b", "#544572");
      spirit();
      rod(wood, [0.789, -1.321, 0.462], [1.201, 1.324, 0.462], 0.066);
      path(
        steel,
        [
          [1.206, 1.247, 0.476],
          [0.49, 1.44, 0.476],
          [-0.436, 1.351, 0.476],
          [-1.427, 0.669, 0.476],
        ],
        0.132,
        0,
      );
      for (let i = -1; i <= 1; i++)
        rod(bone, [i * 0.105, 0.462, 0.695], [i * 0.098, 0.236, 0.687], 0.04);
      break;
    case "XOR Phantom":
      theme("Split prism", "#56fffc", "#872bc9");
      gem(black, 0, 0, 0, 0.908, 1.321, 0.76);
      fins((s) => {
        gem(s < 0 ? skin : glow, s * 0.78, 0.174, 0, 0.524, 1.122, 0.41);
        gem(s < 0 ? glow : skin, s * 1.337, -0.284, 0, 0.168, 0.665, 0.18);
      });
      mirror((s) =>
        rod(
          s > 0 ? glow : "#ee88ff",
          [s * 0.494, -0.474, 0.692],
          [-s * 0.494, 0.486, 0.692],
          0.109,
        ),
      );
      break;
    case "Linked List Serpent":
      theme("Chain cobra", "#baff52", "#0e856c");
      coils(
        [
          [-1.39, -0.57, 0],
          [-0.93, -0.911, 0],
          [0.131, -1.028, 0],
          [0.87, -0.84, 0],
          [0.933, -0.47, 0],
          [0.591, -0.19, 0],
          [-0.266, -0.301, 0.115],
          [-0.59, 0.114, 0.123],
          [-0.353, 0.577, 0],
        ],
        0.251,
      );
      mirror((s) =>
        oval(
          skin,
          -0.353 + s * 0.53,
          0.546,
          -0.148,
          0.331,
          0.7,
          0.21,
          -s * 0.39,
        ),
      );
      head(-0.353, 0.689, 0.176, 1.32);
      break;
    case "Stack Colossus":
      theme("Living pagoda", "#ff7965", "#744851");
      for (let i = 0; i < 5; i++) {
        const y = i * 0.445 - 1.14,
          w = 1.104 - 0.119 * i;
        rod(skin, [0, y, 0], [0, y + 0.34, 0], w, w);
        rod(gold, [0, y + 0.34, 0], [0, y + 0.414, 0], w + 0.1, w + 0.121);
        eye(0, y + 0.179, w, 0.151);
      }
      gem(glow, 0, 1.224, 0, 0.29, 0.346, 0.291);
      fins((s) => claws(1.243 * s, -0.383, 0));
      break;
    case "Monotone Keeper":
      theme("Obsidian porcupine", "#b891ff", "#473977");
      oval(skin, 0, -0.346, 0, 1.048, 0.805, 0.719);
      for (let i = -4; i <= 4; i++)
        rod(
          i % 2 ? skin : glow,
          [i * 0.178, 0.034, -0.184],
          [i * 0.355, 1.048 + i * 0.134, -0.185],
          0.18,
          0,
        );
      head(0, -0.284, 0.49, 1.322);
      mirror((s) => claws(0.586 * s, -0.926, 0.236, 0.79));
      break;
    case "Deque Duelist":
      theme("Four-armed mantis", "#cbff53", "#338d69");
      insect();
      fins((s) => {
        for (let j = 0; j < 2; j++)
          path(
            glow,
            [
              [s * 0.426, 0.163 - j * 0.414, 0.22],
              [s * (1.29 - j * 0.236), 0.83 - j * 1.72, 0.331],
              [s * 0.76, 1.36 - j * 2.64, 0.412],
            ],
            0.125,
            0,
          );
      });
      break;
    case "String Siren":
      theme("Tidal enchantress", "#6cfff0", "#3265b8");
      coils(
        [
          [0, 0.127, 0],
          [0, -0.637, 0],
          [0.263, -1.049, 0],
          [0.788, -1.119, 0],
          [1.088, -0.751, 0],
        ],
        0.221,
      );
      mask(0, 0.641, 0, 1.027);
      gem(glow, 1.131, -0.53, 0, 0.333, 0.373, 0.079);
      fins((s) => {
        for (let j = 0; j < 3; j++)
          path(
            j === 1 ? glow : skin,
            [
              [s * 0.263, 0.863, -0.23],
              [s * (0.686 + j * 0.192), 0.771 - j * 0.17, -0.196],
              [s * (0.587 + j * 0.281), -0.441 - j * 0.154, -0.053],
            ],
            0.102,
            0,
          );
      });
      royal(1.009, 0.655);
      break;
    case "Root Keeper":
      theme("Mandrake elder", "#ccff7c", "#a76138");
      oval(skin, 0, 0, 0, 0.708, 0.94, 0.61);
      for (let i = -3; i <= 3; i++)
        path(
          wood,
          [
            [i * 0.163, -0.387, 0.176],
            [i * 0.267, -1, 0.217],
            [i * 0.419, -1.26, 0.064],
          ],
          0.114,
          0,
        );
      mirror((s) => {
        eye(s * 0.287, 0.182, 0.56, 0.153);
        oval("#549743", s * 0.489, 1.013, 0, 0.259, 0.713, 0.278, -s * 0.859);
      });
      oval(black, 0, -0.19, 0.606, 0.147, 0.184, 0.071);
      break;
    case "Elder Ent":
      theme("Walking ancient oak", "#94ffad", "#388757");
      giant();
      rod(wood, [0, -0.63, 0], [0, 0.976, 0], 0.383, 0.59);
      mirror((s) => {
        eye(s * 0.223, 0.481, 0.488, 0.126);
        for (let j = 0; j < 3; j++) {
          const x = s * (0.301 + 0.368 * j),
            y = 1.262 - 0.229 * j;
          rod(wood, [0, 0.357, -0.12], [x, y, -0.165], 0.126);
          oval(skin, x, y, -0.165, 0.486, 0.358, 0.373);
        }
      });
      for (let j = -2; j <= 2; j++)
        gem(
          "#7baa60",
          j * 0.136,
          -0.092,
          0.555,
          0.107,
          0.562 - Math.abs(j) * 0.121,
          0.125,
        );
      break;
    case "Branch Warden":
      theme("Spirit stag", "#83ffef", "#325973");
      oval(skin, 0, -0.346, 0, 0.544, 0.736, 0.425);
      oval(black, 0, -0.183, 0.326, 0.233, 0.196, 0.18);
      mirror((s) => {
        eye(0.224 * s, 0.126, 0.321, 0.119);
        path(
          gold,
          [
            [s * 0.202, 0.217, 0],
            [s * 0.492, 0.73, 0],
            [s * 1.087, 0.857, 0],
            [s * 1.44, 1.305, 0],
          ],
          0.078,
          0,
        );
        for (let j = 0; j < 3; j++)
          rod(
            gold,
            [s * (0.467 + j * 0.311), 0.787, 0],
            [s * (0.346 + j * 0.347), 1.51 - j * 0.105, 0],
            0.066,
            0,
          );
        oval(skin, s * 0.592, 0.295, 0, 0.356, 0.142, 0.155, s * 0.473);
        gem(glow, s * 0.433, -0.771, 0, 0.127, 0.555, 0.124);
      });
      gem(glow, 0, 0.405, 0.321, 0.097, 0.223, 0.11);
      break;
    case "Heap Guardian":
      theme("Crystal mountain turtle", "#ffce56", "#28787e");
      oval(skin, 0, -0.36, -0.208, 1.202, 0.863, 0.806);
      for (let i = -3; i <= 3; i++)
        gem(
          i % 2 ? gold : glow,
          i * 0.304,
          0.346 - Math.abs(i) * 0.15,
          -0.173,
          0.291,
          1.119 - 0.163 * Math.abs(i),
          0.296,
        );
      head(0, -0.486, 0.481, 1.255);
      mirror((s) => claws(s * 0.883, -0.752, 0.231, 1.133));
      break;
    case "Trie Guardian":
      theme("Alphabet moth", "#fdbbea", "#944892");
      oval(skin, 0, -0.208, 0, 0.213, 0.899, 0.25);
      fins((s) => {
        for (const j of [-1, 1]) {
          oval(
            skin,
            s * 0.791,
            0.479 * j,
            -0.113,
            0.794,
            0.467,
            0.184,
            s * j * 0.669,
          );
          oval(gold, s * 0.924, 0.576 * j, 0.07, 0.266, 0.282, 0.085);
          eye(s * 0.924, 0.576 * j, 0.146, 0.189);
        }
        path(
          gold,
          [
            [0, 0.419, 0],
            [s * 0.218, 1, 0],
            [s * 0.546, 1.284, 0],
          ],
          0.051,
          0.014,
        );
      });
      mask(0, 0.457, 0.14, 0.643);
      break;
    case "Recursion Hydra":
      theme("Three-headed hydra", "#f1ff66", "#147e64");
      oval(skin, 0, -0.923, 0, 1.106, 0.394, 0.664);
      for (const s of [-1, 0, 1]) {
        const y = s ? 0.448 : 0.978;
        coils(
          [
            [0, -0.954, 0],
            [s * 0.69, -0.46, 0],
            [s * 1.104, -0.066, 0],
            [s * 0.967, y, 0],
          ],
          0.184,
        );
        head(s * 0.967, y, 0.129, 1.066);
      }
      break;
    case "Backtracking Minotaur":
      theme("Labyrinth bull", "#ff6655", "#863444");
      giant();
      oval(wood, 0, 0.73, 0.145, 0.611, 0.526, 0.416);
      oval("#bd7b52", 0, 0.493, 0.54, 0.422, 0.226, 0.249);
      mirror((s) => {
        path(
          bone,
          [
            [s * 0.44, 0.871, 0.097],
            [s * 1.087, 0.875, 0.083],
            [s * 1.25, 1.481, 0.066],
          ],
          0.153,
          0,
        );
        oval(black, s * 0.154, 0.546, 0.763, 0.067);
        oval(glow, s * 0.249, 0.843, 0.544, 0.146, 0.061, 0.047, s * 0.31);
      });
      oval(gold, 0, 0.31, 0.779, 0.111, 0.131, 0.034);
      break;
    case "Graph Overlord":
      theme("Astral hive mind", "#68f6ff", "#393076");
      gem(skin, 0, 0, 0, 0.867, 1.05, 0.75);
      eye(0, 0, 0.56, 0.496);
      circle(7, (x, y, i) => {
        const a: V = [1.258 * x, 1.258 * y, 0.019];
        rod(gold, [0, 0, 0], a, 0.028);
        rod(
          glow,
          a,
          [
            1.258 * Math.sin(((i + 2) * Math.PI * 2) / 7),
            1.258 * Math.cos(((i + 2) * Math.PI * 2) / 7),
            0.019,
          ],
          0.016,
        );
        oval(skin, ...a, 0.261);
        eye(a[0], a[1], 0.211, 0.142);
      });
      break;
    case "Grid Leviathan":
      theme("Abyssal kraken", "#ff72ac", "#4751a5");
      oval(skin, 0, 0.474, 0, 0.799, 0.982, 0.679);
      mirror((s) => {
        eye(s * 0.326, 0.323, 0.584, 0.187);
        for (let j = 0; j < 4; j++) {
          const x = s * (0.257 + j * 0.346);
          path(
            skin,
            [
              [s * 0.394, 0.076, 0],
              [x, -0.466 - j * 0.032, 0.116],
              [x * 1.113, -1.411 + j * 0.29, 0.02],
              [x * 1.18, -1.219 + j * 0.38, 0.221],
            ],
            0.133,
            0.033,
          );
          oval(glow, x, -0.532, 0.238, 0.049);
        }
      });
      gem(gold, 0, 0.889, 0.583, 0.132, 0.316, 0.079);
      break;
    case "Order Weaver":
      theme("Runesilk spider", "#ff6987", "#453154");
      insect();
      mirror((s) => {
        path(
          skin,
          [
            [s * 0.292, 0.245, 0],
            [s * 1.042, 1.223, 0.146],
            [s * 1.536, 0.691, 0.354],
          ],
          0.114,
          0.023,
        );
        for (let j = 0; j < 3; j++)
          eye(s * (0.099 + j * 0.115), 0.686 - j * 0.044, 0.492, 0.064);
      });
      gem(glow, 0, -0.53, 0.465, 0.297, 0.376, 0.093);
      break;
    case "Distance Hunter":
      theme("Moonfang wolf", "#94ebff", "#426b99");
      oval(skin, 0, -0.503, 0, 0.706, 0.765, 0.549);
      mirror((s) => {
        for (let i = 0; i < 4; i++)
          rod(
            i % 2 ? steel : skin,
            [0, 0.21, 0],
            [s * (1.264 - i * 0.107), 0.671 - i * 0.478, -0.123],
            0.279,
            0,
          );
        rod(skin, [s * 0.337, 0.674, 0], [s * 0.77, 1.467, 0], 0.309, 0);
        claws(s * 0.488, -0.94, 0.309, 0.941);
      });
      head(0, 0.421, 0.141, 1.56);
      oval(black, 0, 0.373, 1.168, 0.179, 0.115, 0.114);
      break;
    case "Union Twins":
      theme("Eclipse koi", "#93edff", "#fa714d");
      fins((s) => {
        const c = s > 0 ? skin : glow;
        oval(c, s * 0.671, s * 0.174, 0, 0.485, 0.847, 0.393, 0.438);
        eye(s * 0.416, s * 0.678, 0.324, 0.192, gold);
        rod(c, [s * 0.82, 0, 0], [s * 0.624, -s * 1.071, 0], 0.418, 0.119);
        for (let j = 0; j < 2; j++)
          rod(
            c,
            [s * 0.624, -s * 0.841, 0],
            [s * (0.063 + j * 1.154), -s * 1.394, 0],
            0.19,
            0,
          );
        gem(gold, s * 1.197, 0.034, 0, 0.32, 0.43, 0.097);
      });
      break;
    case "Orbit Emperor":
      theme("Saturn djinn", "#ff84f0", "#68358d");
      spirit();
      royal(1, 0.847);
      circle(36, (x, y, i) => {
        const a = ((i + 1) * Math.PI) / 18;
        rod(
          gold,
          [1.53 * x, 0.513 * y + 0.31 * x, y * 0.76],
          [
            1.53 * Math.sin(a),
            0.513 * Math.cos(a) + 0.31 * Math.sin(a),
            0.76 * Math.cos(a),
          ],
          0.036,
        );
        if (i % 9 === 0)
          oval(glow, 1.53 * x, 0.513 * y + 0.31 * x, y * 0.76, 0.132);
      });
      break;
    case "Gilded Scarab":
      theme("Sun beetle", "#fff175", "#d89832");
      insect();
      mirror((s) => {
        oval(gold, s * 0.283, -0.399, 0.347, 0.312, 0.657, 0.274);
        rod(gold, [s * 0.173, 0.62, 0], [s * 0.563, 1.316, 0], 0.108, 0);
      });
      oval(glow, 0, 1.133, 0, 0.332);
      fins((s) =>
        wings(s, "#219a96", [
          [1.663, 0.779],
          [1.612, 0.294],
          [1.497, -0.082],
        ]),
      );
      break;
    case "Desert Monarch":
      theme("Scorpion pharaoh", "#ff9433", "#975338");
      oval(skin, 0, -0.504, 0, 0.705, 0.621, 0.502);
      coils(
        [
          [0.333, -0.638, -0.34],
          [0.81, 0.261, -0.4],
          [0.864, 1.181, -0.41],
          [0.136, 1.404, -0.36],
          [-0.542, 1.221, -0.216],
        ],
        0.206,
      );
      gem(glow, -0.538, 0.943, -0.171, 0.176, 0.358, 0.164);
      mask(0, 0.023, 0.246, 1);
      fins((s) => {
        oval(gold, s * 1.022, -0.385, 0.097, 0.381, 0.401, 0.252);
        for (const j of [-1, 1])
          rod(
            gold,
            [s * (1.044 + j * 0.226), -0.211, 0.157],
            [s * (1.044 + j * 0.159), 0.445, 0.18],
            0.177,
            0,
          );
      });
      break;
    case "Memory Drake":
      theme("Ember salamander", "#ffde72", "#b84835");
      drake();
      mirror((s) => {
        for (let i = 0; i < 3; i++)
          rod(
            gold,
            [s * 0.32, 0.152 - i * 0.21, 0],
            [s * (0.758 + i * 0.16), 0.382 - i * 0.218, 0],
            0.154,
            0,
          );
      });
      coils(
        [
          [0.233, -0.716, -0.188],
          [1.181, -0.73, -0.26],
          [1.365, 0.024, -0.218],
          [1.115, 0.581, 0],
        ],
        0.138,
      );
      gem(glow, 1.106, 0.889, 0, 0.229, 0.479, 0.253);
      break;
    case "Grid Dragon":
      theme("Glacier wyrm", "#73eeff", "#3266aa");
      drake();
      for (let j = -3; j <= 3; j++)
        gem(
          j % 2 ? glow : steel,
          j * 0.391,
          0.126,
          -0.463,
          0.248,
          1.39 - 0.174 * Math.abs(j),
          0.288,
        );
      gem(snow, 0, 1.126, 0.171, 0.152, 0.345, 0.14);
      break;
    case "Knapsack Mimic":
      theme("Cursed treasure chest", "#ff645c", "#915134");
      for (const y of [-0.726, -0.451, 0.463, 0.787])
        rod(wood, [-0.938, y, 0], [0.938, y, 0], 0.289);
      for (const y of [-0.283, 0.318])
        rod(gold, [-1.004, y, 0.184], [1.004, y, 0.184], 0.102);
      oval(black, 0, 0.024, 0, 1.001, 0.463, 0.318);
      for (let j = -4; j <= 4; j++)
        for (const s of sides)
          rod(
            bone,
            [j * 0.201, 0.26 * s, 0.327],
            [j * 0.201, 0.098 * s - (j % 2) * 0.059, 0.391],
            0.096,
            0,
          );
      mirror((s) => {
        eye(0.43 * s, 0.633, 0.259, 0.174);
        claws(1.087 * s, -0.58, 0);
      });
      oval(blood, 0.144, -0.286, 0.397, 0.174, 0.453, 0.082, 0.38);
      gem(gold, 0, 0.766, 0.311, 0.119, 0.188, 0.079);
      break;
    case "Sequence Wyvern":
      theme("Storm wyvern", "#ef91ff", "#7642b1");
      drake();
      fins((s) =>
        wings(s, skin, [
          [1.659, 1.464],
          [1.568, 0.613],
          [1.437, -0.132],
          [1.118, -0.791],
        ]),
      );
      break;
    case "Interval Dragon":
      theme("Hourglass amphiptere", "#ffd78a", "#a53a58");
      coils(
        [
          [-1.171, -1.146, 0],
          [-0.236, -0.866, 0],
          [0.764, -0.438, 0],
          [0.756, -0.118, 0],
          [-0.746, 0.526, 0],
          [-0.772, 0.801, 0],
          [0.053, 1.115, 0],
          [0.855, 0.944, 0.105],
        ],
        0.184,
      );
      coils(
        [
          [1.184, -1.139, 0],
          [0.077, -0.914, 0],
          [-0.808, -0.449, 0],
          [-0.782, -0.052, 0],
          [0.782, 0.624, 0.167],
        ],
        0.184,
      );
      head(0.867, 0.779, 0.286, 1.03);
      head(-0.848, 0.676, 0.251, 1.03);
      gem(glow, 0, 0.157, 0.299, 0.203, 0.291, 0.199);
      break;
    case "Dynamic Programming Dragon":
      theme("Celestial thunder dragon", "#ff7782", "#37427f");
      giant();
      head(0, 0.721, 0.114, 1.451);
      fins((s) =>
        wings(s, skin, [
          [1.566, 1.374],
          [1.647, 0.543],
          [1.537, 0.061],
        ]),
      );
      gem(gold, 0, 1.181, 0.491, 0.156, 0.312, 0.134);
      break;
    case "Mask Phantom":
      theme("Nine-tailed fox", "#ff607b", "#f0dccd");
      for (let j = -4; j <= 4; j++) {
        const x = 1.45 * Math.sin(j * 0.485),
          y = 1.093 * Math.cos(j * 0.485);
        oval(
          j % 2 ? blood : skin,
          x * 0.738,
          y * 0.822,
          -0.411,
          0.208,
          0.769,
          0.243,
          -j * 0.485,
        );
        gem(glow, x, y + 0.075, -0.253, 0.114, 0.177, 0.127);
      }
      oval(black, 0, -0.512, 0, 0.549, 0.791, 0.491);
      oval(skin, 0, 0.237, 0.351, 0.623, 0.533, 0.407);
      mirror((s) => {
        rod(
          skin,
          [s * 0.326, 0.48, 0.273],
          [s * 0.643, 1.121, 0.282],
          0.203,
          0,
        );
        oval(black, s * 0.258, 0.242, 0.718, 0.161, 0.057, 0.062, s * 0.436);
        rod(
          blood,
          [s * 0.172, 0.123, 0.752],
          [s * 0.447, 0.151, 0.661],
          0.055,
          0.019,
        );
      });
      gem(blood, 0, 0.525, 0.706, 0.093, 0.186, 0.063);
      gem(black, 0, -0.066, 0.731, 0.085);
      break;
    case "Segment Sentinel":
      theme("Blade centipede", "#f57946", "#344760");
      for (let j = 0; j < 7; j++) {
        const x = 0.487 * Math.sin(j * 0.771),
          y = 0.753 - j * 0.327;
        oval(skin, x, y, -0.09, 0.428, 0.294, 0.327);
        mirror((s) =>
          path(
            j % 2 ? steel : gold,
            [
              [x, y, 0],
              [x + s * 0.717, y + 0.211, 0.034],
              [x + s * 1.07, y - 0.074, 0.066],
            ],
            0.082,
            0,
          ),
        );
        gem(glow, x, y, 0.231, 0.102, 0.103, 0.076);
      }
      mask(0, 0.937, 0.174, 0.929);
      break;
    case "Fenwick Giant":
      theme("Lodestone giant", "#96ffcb", "#3c7975");
      giant();
      for (let i = 0; i < 3; i++) {
        gem(skin, 0, 0.48 + 0.363 * i, 0.032, 0.616 - i * 0.135, 0.361, 0.414);
        eye(0, 0.48 + 0.363 * i, 0.412, 0.118);
      }
      mirror((s) => {
        for (let i = 0; i < 3; i++)
          gem(
            i % 2 ? glow : steel,
            s * (1.378 - 0.24 * i),
            0.548 + 0.359 * i,
            0,
            0.166,
            0.236,
            0.144,
          );
      });
      break;
    case "Grandmaster Algorithm King":
      theme("Undying sovereign", "#b583ff", "#442770");
      rod(skin, [0, -1.336, -0.213], [0, 0.516, -0.163], 1.087, 0.522);
      rod(black, [0, -1.354, 0.015], [0, 0.473, 0.036], 0.772, 0.428);
      mirror((s) => {
        path(
          gold,
          [
            [s * 0.418, 0.398, 0.296],
            [s * 0.251, -0.216, 0.572],
            [s * 0.684, -1.205, 0.397],
          ],
          0.052,
        );
        oval(gold, s * 0.614, 0.312, 0, 0.409, 0.26, 0.356);
        for (let j = 0; j < 3; j++)
          rod(
            gold,
            [s * (0.562 + 0.141 * j), 0.321, 0],
            [s * (0.733 + 0.217 * j), 0.927 - 0.166 * j, -0.115],
            0.105,
            0,
          );
        rod(
          skin,
          [s * 0.583, 0.308, 0],
          [s * 0.913, -0.297, 0.252],
          0.199,
          0.246,
        );
        claws(s * 0.931, -0.226, 0.326, 0.774);
      });
      mask(0, 0.691, 0.063, 1.04, black);
      royal(0.983, 1.02);
      gem(gold, 0, 0.069, 0.606, 0.194, 0.289, 0.112);
      gem(glow, 0, 0.069, 0.704, 0.107, 0.176, 0.079);
      rod(gold, [1.024, -1.334, 0.563], [1.024, 0.681, 0.563], 0.052);
      gem(glow, 1.024, 0.867, 0.563, 0.142, 0.306, 0.138);
      oval(glow, -1.094, 0.258, 0.71, 0.216);
      break;
    default:
      throw new Error("Missing guardian: " + name);
  }
  return { species, glow, shapes };
}
export const monsters = guardians.map(design);

// Project the same shapes onto small cards without creating extra WebGL contexts.
export const Portrait = memo(function Portrait({
  index,
  large = false,
}: {
  index: number;
  large?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const size = large ? 700 : 148;
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    ctx.setTransform(size / 3.8, 0, 0, -size / 3.8, size / 2, size / 2);
    ctx.clearRect(-2, -2, 4, 4);
    const depth = ({ p, v, kind }: Shape) =>
      kind === "rod" ? (p[2] + v[2]) / 2 : p[2];
    const { shapes, glow } = monsters[index];
    for (const shape of [...shapes].sort((a, b) => depth(a) - depth(b))) {
      const {
        kind,
        c,
        p: [x, y],
        v: [u, v],
        r,
        end,
      } = shape;
      ctx.beginPath();
      if (kind === "rod") {
        const a = Math.atan2(v - y, u - x),
          dx = Math.sin(a),
          dy = -Math.cos(a);
        ctx.moveTo(x + r * dx, y + r * dy);
        ctx.lineTo(u + end * dx, v + end * dy);
        ctx.lineTo(u - end * dx, v - end * dy);
        ctx.lineTo(x - r * dx, y - r * dy);
      } else if (kind === "gem") {
        ctx.moveTo(x, y + v);
        ctx.lineTo(x + u, y);
        ctx.lineTo(x, y - v);
        ctx.lineTo(x - u, y);
      } else ctx.ellipse(x, y, u, v, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = c;
      ctx.fill();
      if (kind !== "rod" && c !== glow) {
        const grad = ctx.createLinearGradient(x, y + v, x, y - v);
        grad.addColorStop(0, "#ffffff38");
        grad.addColorStop(0.4, "#ffffff00");
        grad.addColorStop(1, "#05092177");
        ctx.fillStyle = grad;
        ctx.fill();
      }
    }
  }, [index, size]);
  return (
    <canvas
      aria-hidden={!large}
      aria-label={large ? guardians[index] : undefined}
      ref={ref}
      width={size}
      height={size}
      className={large ? "monsterArt" : "monsterIcon"}
    />
  );
});
