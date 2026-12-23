import { db, done, rank, score, masteredTopics } from "./store";
export const kingdoms = [
  "Amber Terraces",
  "Vault of Echoes",
  "Twinspire Pass",
  "Windglass Reach",
  "River of Suns",
  "Halflight Citadel",
  "Oracle Heights",
  "Crystal Foundry",
  "Hourglass Coast",
  "Rune Observatory",
  "Ironchain Hollow",
  "Skyward Keep",
  "Obsidian Steps",
  "Tidegate",
  "Court of Whispers",
  "Forkwood",
  "Elderbough",
  "The Ordered Grove",
  "Cloudspire",
  "Temple of Names",
  "Mirror Rift",
  "Thorn Labyrinth",
  "Wayfinder Isles",
  "Mosaic Basin",
  "Clockwork Dominion",
  "Starpath Ridge",
  "Covenant Peak",
  "Astral Nexus",
  "Golden Dunes",
  "Sunhawk Plateau",
  "Ember Road",
  "Frostweave",
  "Hoard of Kings",
  "Silken Vale",
  "Shattered Crown",
  "Citadel of Ages",
  "Mooncipher",
  "Sentinel Woods",
  "Lantern Peaks",
  "Dragonforge",
];
export const magic = [
  {
    name: "Ember bolt",
    color: "#ff965c",
    need: "Starter",
    effect: "Launch a fireball",
  },
  {
    name: "Glacial lance",
    color: "#75e3ff",
    need: "3 solves",
    effect: "Pierce the air with ice shards",
  },
  {
    name: "Stormcall",
    color: "#c194ff",
    need: "200 XP",
    effect: "Call down a fork of lightning",
  },
  {
    name: "Solar nova",
    color: "#ffda76",
    need: "1 topic cleared",
    effect: "Release a solar shockwave",
  },
];
export function bond(preview?: number) {
  const wins = db.list.filter(done).length,
    mastery = masteredTopics().length;
  const stage =
    preview ?? Math.min(6, rank() + Number(wins >= 3) + Number(mastery > 0));
  const unlocked = [true, wins >= 3, score() >= 200, mastery > 0];
  const spell = unlocked[db.spell] ? db.spell : 0;
  return {
    stage,
    wins,
    mastery,
    spell,
    unlocked,
    form: [
      "Hatchling",
      "Fledgling",
      "Sky drake",
      "Storm drake",
      "Elder wyrm",
      "Star wyrm",
      "Celestial dragon",
    ][stage],
  };
}
