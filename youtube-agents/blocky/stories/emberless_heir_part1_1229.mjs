// Story written automatically by Gemini (agents/blocky.py). Shots: emberless_heir_part1_1229.shots.js (move library).
export const STORY = {
  name: "emberless_heir_part1_1229",
  out: "emberless_heir_part1_1229.mp4",
  endCard: "Should Ren search the fire or stay safe? Follow for Part 2!",
  voice: { engine: "edge", name: "en-US-AndrewNeural", rate: "+25%", pitch: "+8Hz" },
  music: { bar: 2.0 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s02", "s05", "s07", "s09"].map(at), poofs: ["s06"].map(at), hopefulAt: at("s06") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "They laughed at my tiny fox!"
  },
  {
    "shot": "s02",
    "text": "Every teen summoned a roaring lava beast!"
  },
  {
    "shot": "s03",
    "text": "My card read Rank F: Ash Fox, no flame."
  },
  {
    "shot": "s04",
    "text": "They called me Emberless and shoved me away."
  },
  {
    "shot": "s05",
    "text": "That night, a cursed blue flame trapped my house!"
  },
  {
    "shot": "s06",
    "text": "Suddenly, my little fox ate the dark fire!"
  },
  {
    "shot": "s07",
    "text": "It revealed my vanished sister’s last memory."
  },
  {
    "shot": "s08",
    "text": "She was not taken... she walked into the fire smiling!"
  },
  {
    "shot": "s09",
    "text": "Should Ren search the fire or stay safe? Follow for Part 2!"
  }
],
};
