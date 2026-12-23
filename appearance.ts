import { db, rank } from "./store";
export const rankGear = [
  "Field gear",
  "Ranger hat & compass shield",
  "Frost horns & split plasma blade",
  "Halo",
  "Elemental aura",
  "Crown",
  "Moonveil wings",
];
export const energy = [
  "#4dffe0",
  "#ffe08b",
  "#2deafa",
  "#ce99ff",
  "#ff8759",
  "#ffca55",
  "#6ffaff",
];
const armor = [
  "#435585",
  "#317458",
  "#2453a6",
  "#8361e5",
  "#c6553f",
  "#e6ad44",
  "#5538ad",
];
export function appearance(preview?: number) {
  const level = preview ?? rank();
  const gear = preview == null ? db : {};
  return {
    level,
    gear,
    scarf:
      gear.scarf ||
      (level === 1
        ? "#a14a20"
        : level === 2
          ? "#162459"
          : level === 6
            ? "#361165"
            : undefined),
    accent: gear.dye || energy[level],
    plate: gear.suit || armor[level],
  };
}
