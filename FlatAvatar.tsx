import { appearance } from "./appearance";
import React from "react";
import { topics } from "./store";
export function FlatAvatar({ preview }: { preview?: number } = {}) {
  const {
    gear,
    level,
    accent: color,
    plate,
    scarf: cloth,
  } = appearance(preview);
  const ranger = level === 1,
    frost = level === 2;
  const mystic = level === 6,
    trim = frost ? "#acedff" : mystic ? "#c6cdff" : "#ecc377",
    scarf = cloth || "#ff385e";
  const glow = (t) =>
    "hsl(" + ((topics.indexOf(t) * 43 + 169) % 360) + " 85% 65%)";
  return (
    <svg aria-label="Adventurer" className="paper" viewBox="-140 -164 280 322">
      <ellipse
        cy="126"
        rx="106"
        ry="17"
        stroke={color}
        strokeWidth="3"
        fill="#203d65"
      />
      {level >= 4 &&
        gear.aura !== false &&
        Array.from({ length: level === 6 ? 24 : 12 }, (_, i) => (
          <circle
            key={i}
            cx={Math.cos(i * 2.4) * (104 + (i % 3) * 6)}
            cy={Math.sin(i * 2.4) * (100 + (i % 4) * 7) - 12}
            r={(i % 3) + 1.4}
            fill={color}
          />
        ))}
      {mystic && (
        <>
          {[-1, 1].map((s) => (
            <g
              key={s}
              transform={"scale(" + s + " 1)"}
              stroke="#b8baff"
              strokeWidth="2"
            >
              <path
                fill="#9263fa"
                d="M40 10 86 -76 128 -126 110 -56Z M56 25 106 -38 139 -62 119 -8Z M45 48 104 11 138 0 110 38Z M42 51 95 45 125 79 78 65Z"
              />
              <path
                fill={color}
                stroke="none"
                d="M80 -20 128 -126 99 -42ZM93 9 139 -62 114 -4ZM76 40 138 0 104 33Z"
              />
            </g>
          ))}
          <path fill="#dbfbff" d="M-47 -150 Q0 -103 47 -150 Q0 -81 -47 -150Z" />
          <path
            fill={color}
            d="M0 -163 5 -148 17 -144 5 -140 0 -126 -5 -140 -17 -144 -5 -148Z"
          />
        </>
      )}
      {level >= 3 && !mystic && (
        <circle cy="-49" r="94" fill="none" stroke={color} strokeWidth="4" />
      )}
      <path d="M-25 5L-104 52L-78 93L23 43Z" fill={scarf} />
      {[-1, 1].map((i) => (
        <g key={i} transform={"scale(" + i + " 1)"}>
          <rect x="5" y="65" width="34" height="52" rx="7" fill="#121e36" />
          <rect x="4" y="91" width="44" height="32" rx="8" fill="#6483b6" />
          <rect x="41" y="18" width="27" height="58" rx="12" fill="#17294a" />
          <rect
            x="39"
            y="8"
            width="34"
            height="26"
            rx="8"
            fill={level > 0 ? color : "#edf8ff"}
          />
        </g>
      ))}
      <rect x="-40" y="10" width="80" height="68" rx="12" fill={plate} />
      <path d="M0 21L12 36L0 51L-12 36Z" fill={color} />
      <rect x="-50" y="-4" width="100" height="22" rx="9" fill={scarf} />
      <path
        fill={plate}
        stroke={trim}
        strokeWidth="4"
        d="M-60 -15V-61Q-57 -108 0 -113Q57 -108 60 -61V-15L0 6Z"
      />
      <path fill="#0b162c" d="M-53 -69 0 -52 53 -69 41 -25 0 1 -41 -25Z" />
      <path
        fill={color}
        d="M-40 -54 -9 -45 -15 -38 -33 -42ZM40 -54 9 -45 15 -38 33 -42Z"
      />
      {ranger ? (
        <g>
          <path
            fill={plate}
            stroke="#143929"
            strokeWidth="4"
            d="M-63 -84 -27 -134 29 -140 59 -80Z"
          />
          <path fill="#87411f" d="M-52 -98 50 -95 60 -78 -60 -81Z" />
          <path
            fill="#ff9947"
            d="M39 -85 65 -139 103 -158 88 -119 69 -112 79 -111Z"
          />
          <ellipse
            cy="-79"
            rx="98"
            ry="13"
            fill="#183e31"
            stroke={trim}
            strokeWidth="3"
            transform="rotate(5)"
          />
          <path fill={trim} d="M0 -102 12 -89 0 -76 -12 -89Z" />
        </g>
      ) : (
        <>
          {frost &&
            [-1, 1].map((s) => (
              <path
                key={s}
                transform={"scale(" + s + " 1)"}
                fill={color}
                stroke={trim}
                strokeWidth="3"
                d="M42 -61 68 -101 61 -157 96 -100 70 -49Z"
              />
            ))}
          <path
            fill={trim}
            d="M-62 -53 -87 -105 -54 -77 0 -58 54 -77 87 -105 62 -53 52 -69 0 -48 -52 -69ZM0 -115 11 -76 0 -55 -11 -76Z"
          />
        </>
      )}
      <path
        fill={plate}
        stroke={trim}
        strokeWidth="3"
        d="M-24 -26 0 -34 24 -26 18 -7 0 4 -18 -7Z"
      />
      {ranger ? (
        <g transform="translate(-69 49)">
          <circle r="44" fill="#183e31" stroke={trim} strokeWidth="7" />
          <path fill={color} d="M0 -37 9 -9 37 0 9 9 0 37 -9 9 -37 0 -9 -9Z" />
        </g>
      ) : (
        <>
          <path
            fill={plate}
            stroke={trim}
            strokeWidth="4"
            d="M-105 29 -69 13 -33 29 -40 61 -69 92 -98 61Z"
          />
          <path fill={color} d="M-69 27 -54 49 -69 73 -84 49Z" />
        </>
      )}
      {gear.weapon !== false && (
        <g transform="translate(54 66) rotate(43)">
          <path
            d={
              frost
                ? "M-3 0 -15 -20 -5 -114 -3 -32Z M3 0 15 -20 5 -114 3 -32Z"
                : "M-8 0V-74L0 -94L8 -74V0Z"
            }
            fill={
              gear.blade ? glow(gear.blade) : level >= 2 ? color : "#94d6ff"
            }
          />
          <path stroke="#ffc455" strokeWidth="7" d="M-20 0h40" />
        </g>
      )}
      {gear.sigil && (
        <path fill={glow(gear.sigil)} d="M-104 -68l14 23-14 23-14-23Z" />
      )}
      {level === 5 && (
        <path fill="#ffc455" d="M-33 -99l-6-27 21 13 18-30 18 30 21-13-6 27Z" />
      )}
    </svg>
  );
}
