// Story written automatically by Gemini (agents/blocky.py). Shots: awakening_echo_secret_1221.shots.js (move library).
export const STORY = {
  name: "awakening_echo_secret_1221",
  out: "awakening_echo_secret_1221.mp4",
  endCard: "Is Aarav's elder brother really alive? Follow for Episode 2!",
  voice: { engine: "edge", name: "en-US-GuyNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s02", "s14", "s15", "s20"].map(at), poofs: ["s16"].map(at), hopefulAt: at("s14") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "Everyone at the Academy was laughing at my glowing blue card."
  },
  {
    "shot": "s02",
    "text": "My best friend Kabir had just unlocked an S-Rank blazing flame."
  },
  {
    "shot": "s03",
    "text": "Classmates summoned blinding lightning and unbreakable iron armor all around me."
  },
  {
    "shot": "s04",
    "text": "Then my crystal card flashed the words: F-Rank Echo Listener."
  },
  {
    "shot": "s05",
    "text": "The headmaster frowned and announced, 'A useless power with zero battle ability.'"
  },
  {
    "shot": "s06",
    "text": "The entire arena exploded into cruel mockery and pointing fingers."
  },
  {
    "shot": "s07",
    "text": "I clutched my fists thinking only of my little sister Priya."
  },
  {
    "shot": "s08",
    "text": "She was waiting back home, praying I would earn our family honor."
  },
  {
    "shot": "s09",
    "text": "Instead, as punishment for my rank, I received the night cleanup chore."
  },
  {
    "shot": "s10",
    "text": "I had to sweep the academy's ancient haveli, locked for fifty years."
  },
  {
    "shot": "s11",
    "text": "The heavy iron gates creaked open under the pale silver moonlight."
  },
  {
    "shot": "s12",
    "text": "Cobwebs covered every corner, and dust hung thick inside the darkness."
  },
  {
    "shot": "s13",
    "text": "Suddenly, a cold wind rushed through the shattered wooden windows."
  },
  {
    "shot": "s14",
    "text": "My ears started buzzing violently, pulsing with strange blue rings of light."
  },
  {
    "shot": "s15",
    "text": "Hundreds of faint whispers trapped in the brick walls awakened at once."
  },
  {
    "shot": "s16",
    "text": "Voices from centuries ago screamed secrets that the academy had buried forever."
  },
  {
    "shot": "s17",
    "text": "Every single ghost echo in the grand hall began whispering my name."
  },
  {
    "shot": "s18",
    "text": "Then, one clear voice echoed directly from inside the stone hearth."
  },
  {
    "shot": "s19",
    "text": "It was my elder brother Rohan, who had mysteriously vanished ten years ago."
  },
  {
    "shot": "s20",
    "text": "His echo said, 'Aarav, run... I am not dead.'"
  }
],
};
