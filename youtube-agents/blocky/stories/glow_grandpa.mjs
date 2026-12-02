// Story #2 — "In this town, when you help someone, you glow. But only if somebody sees it."
// Original script. Each line = one voice clip; `shot` = camera setup in glow_grandpa.shots.js.
export const STORY = {
  name: "glow_grandpa",
  out: "in_this_town_glow_grandpa.mp4",
  endCard: "WHO WILL YOU HELP TODAY",
  sound: (shots) => {
    const at = (id, re) => { const s = shots.find((x) => x.id === id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sparkles: [at("town", /^glow/i), at("seen", /^sees/i), at("mayor", /^glows/i), at("glowed", /^glowed/i), at("ending", /^thought/i)],
      poofs: [],
      hopefulAt: shots.find((s) => s.id === "glowed").lineStart - 0.3,
    };
  },
  lines: [
    { shot: "town",    text: "In this town, when you help someone, you glow." },
    { shot: "seen",    text: "But only if somebody sees it." },
    { shot: "mayor",   text: "So everyone helps where people can see. Our mayor glows like a light bulb." },
    { shot: "grandpa", text: "And then there's my grandpa. He has never glowed. Not once." },
    { shot: "school",  text: "Kids at school said he must never help anybody. And I started to believe them." },
    { shot: "sneak",   text: "Then one night, I saw him sneak out with his old toolbox." },
    { shot: "fence",   text: "He fixed Mrs. Rosa's broken fence." },
    { shot: "food",    text: "He left a box of food at Leo's door, and walked away before anyone woke up." },
    { shot: "hide",    text: "Nobody saw. Nobody, except me." },
    { shot: "glowed",  text: "And for the first time in his life, my grandpa glowed." },
    { shot: "why",     text: "Why do you help when no one is watching? I asked. He smiled. Because helping was never about the glow." },
    { shot: "ending",  text: "Today, I fixed a fence where nobody could see. At least, that's what I thought." },
  ],
};
