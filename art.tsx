import React, { useEffect, useRef } from "react";
export default function Landscape({ type = 0, knight = true }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!,
      g = c.getContext("2d")!,
      W = (c.width = 600),
      H = (c.height = 166);
    let seed = 741,
      r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    function rect(x, y, w, h, color) {
      g.fillStyle = color;
      g.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
    }
    function disk(x, y, R, color) {
      for (let i = -R; i <= R; i++) {
        let n = Math.round(Math.sqrt(R * R - i * i));
        rect(x - n, y + i, 2 * n + 1, 1, color);
      }
    }
    const sky = g.createLinearGradient(0, 0, 0, 160);
    ["#080f33", "#183275", "#285bb0", "#4fbde2", "#a0fff0", "#274594"].forEach(
      (v, i) => sky.addColorStop(i / 5, v),
    );
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) {
      let x = r() * W,
        y = r() * 90;
      rect(x, y, 1, 1, "#bafaff99");
      if (i % 23 == 0) {
        rect(x - 1, y, 3, 1, "#fff");
        rect(x, y - 2, 1, 5, "#bcffff");
      }
    }
    for (let i = 50; i > 23; i--) disk(421, 49, i, "#60faff08");
    disk(421, 49, 24, "#b8ffff");
    disk(421, 48, 22, "#ecffff");
    for (let i = 0; i < 65; i++) {
      let x = r() * W,
        y = 35 + r() * 75;
      for (let j = 0; j < 10; j++)
        rect(x + r() * 43, y + j, 10 + r() * 47, 1 + r() * 2, "#78dfff26");
    }
    function pine(x, y, h, col) {
      rect(x - 1, y - h, 2, h, col);
      for (let i = 2; i < h * 0.92; i++) {
        let a = Math.floor(i * 0.21 * (0.55 + (i % 8) / 14) + r() * 1.6);
        rect(x - a, y - h + i, 2 * a, 1, col);
      }
    }
    for (let j = 0; j < 3; j++) {
      let y = 0;
      for (let x = 0; x < W; x++) {
        y = y * 0.94 + (r() - 0.5) * 3;
        let top =
          94 +
          j * 18 +
          Math.sin(x * 0.047 + j) * 10 +
          Math.cos(x * 0.095) * 4 +
          y -
          Math.max(0, x - 500) * 0.45;
        rect(x, top, 1, 170, ["#3971bd", "#22539a", "#142e69"][j]);
        if (j && r() < 0.31)
          pine(x, top + 3, r() * 12 + 4, j == 2 ? "#142e69" : "#22539a");
      }
    }
    function rock(x, y, width) {
      for (let i = 0; i < width; i++) {
        let top =
          y + Math.pow(Math.abs(i - width / 2) / (width / 2), 2) * 32 + r() * 5;
        rect(x + i, top, 1, 100, "#0b1740");
        rect(x + i, top, 1, r() * 20, "#183573");
        rect(x + i, top, 1, 3, "#3485ac");
      }
    }
    rock(390, 91, 151);
    function tower(x, y, w, h) {
      rect(x - w, y, w * 2, h, "#112058");
      rect(x - w, y, w * 0.7, h, "#335499");
      rect(x - w, y, 2, h, "#65c9ea");
      for (let j = 4; j < h - 3; j += 10)
        for (let k = -w + 3; k < w - 1; k += 5)
          rect(x + k, y + j, 2, 4, r() < 0.48 ? "#75ffff" : "#0a1644");
      for (let i = 0; i < w * 2.6; i++) {
        let a = Math.floor(i * 0.48);
        rect(x - a, y - w * 2.6 + i, a * 2 + 1, 1, "#0a1543");
        rect(x - a, y - w * 2.6 + i, a * 0.54 + 1, 1, "#2468ae");
      }
      rect(x, y - w * 2.6 - 8, 1, 10, "#102052");
      for (let i = 0; i < 10; i++)
        rect(
          x + i,
          y - w * 2.6 - 8 + Math.sin(i * 0.6),
          1,
          4 - i / 4,
          "#34ffdc",
        );
    }
    [
      [464, 40, 9, 54],
      [446, 53, 6, 43],
      [480, 49, 6, 50],
      [456, 64, 8, 35],
      [495, 69, 5, 32],
      [433, 70, 5, 30],
      [474, 74, 8, 25],
    ].forEach(([a, b, d, e]) => tower(a, b, d, e));
    for (let x = 426; x < 501; x++) {
      rect(x, 87 + (x % 6 > 2 ? 2 : 0), 1, 10, "#0b1947");
    }
    disk(465, 93, 4, "#80ffff");
    rect(461, 93, 9, 6, "#80ffff");
    for (let i = 0; i < 70; i++) {
      let x = 465 + Math.sin(i * 0.15) * i * 0.48;
      rect(x - i / 5, 99 + i, 8 + i * 0.32, 1, "#50cef3");
      rect(x, 99 + i, r() * 9, 1, "#bfffff");
    }
    for (let i = 0; i < 200; i++) {
      let x = r() * 600;
      if (x < 355 || x > 517)
        pine(x, 165, 12 + r() * 58 + Math.max(0, x - 542) * 0.76, "#081333");
    }
    for (let x = 0; x < 425; x++) {
      let y =
        132 +
        (x > 404 ? (x - 404) * 1.6 : Math.max(0, 360 - x) * 0.33) +
        r() * 3;
      rect(x, y, 1, 80, "#060e28");
      rect(x, y, 1, r() * 5, "#157287");
      rect(x, y, 1, 1, "#65fff2");
    }
    if (!knight) return;
    g.translate(383, 132);
    for (let i = 0; i < 43; i++)
      rect(
        -i - 4,
        -28 + Math.sin(i / 6) * 3 + i * 0.19,
        1,
        7 - i * 0.14,
        i % 19 < 10 ? "#ff4962" : "#c12150",
      );
    for (let i = 0; i < 22; i++)
      rect(
        -8 - i * 0.6,
        -24 + i,
        15 + i * 0.55,
        1,
        i % 7 ? "#86204d" : "#be2251",
      );
    rect(-8, -11, 6, 12, "#070c25");
    rect(4, -12, 6, 13, "#070c25");
    rect(-8, -25, 17, 19, "#0a1331");
    rect(-8, -39, 16, 13, "#182455");
    rect(-5, -42, 12, 4, "#506aa2");
    rect(2, -39, 7, 11, "#769ddb");
    rect(8, -39, 2, 10, "#ccffff");
    rect(-3, -35, 13, 3, "#071436");
    rect(5, -35, 5, 1, "#31ffff");
    rect(-10, -29, 19, 4, "#ff344d");
    rect(3, -24, 9, 8, "#41578f");
    rect(6, -24, 7, 3, "#adfbff");
    rect(9, -17, 6, 5, "#172652");
    for (let i = 0; i < 17; i++) {
      rect(14 + i, -13 + i * 0.8, 4, 2, "#54ccff");
      rect(15 + i, -14 + i * 0.8, 3, 1, "#fff");
    }
    for (let i = 0; i < 10; i++) rect(12 + i, -9 - i, 2, 2, "#ffc466");
  }, [knight]);
  return (
    <canvas
      ref={ref}
      className="scene"
      style={{ filter: "hue-rotate(" + type * 31 + "deg)" }}
    />
  );
}
