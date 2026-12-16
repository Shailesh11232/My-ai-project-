// Story written automatically by Gemini (agents/blocky.py). Shots: secret_sweets_light_1216.shots.js (move library).
export const STORY = {
  name: "secret_sweets_light_1216",
  out: "secret_sweets_light_1216.mp4",
  endCard: "पापा ने क्या छुपाया था?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s01", "s03", "s07"].map(at), poofs: ["s06"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "इस शहर में झूठ छुपाते ही सिर पर रोशनी चमक उठती है!"
  },
  {
    "shot": "s02",
    "text": "आज गोलू ने मम्मी की बनाई सारी मिठाई अकेले चट कर दी।"
  },
  {
    "shot": "s03",
    "text": "सिर पर रोशनी जलते ही गोलू ने जल्दी से टोपी पहन ली।"
  },
  {
    "shot": "s04",
    "text": "तभी मम्मी आई, \"गोलू! अलमारी से मिठाई किसने निकाली?\""
  },
  {
    "shot": "s05",
    "text": "गोलू बोला \"बिल्ली ने!\", और डर के मारे आँखें बंद कर लीं।"
  },
  {
    "shot": "s06",
    "text": "मम्मी ने टोपी उतारी, पर गोलू का सिर नहीं चमक रहा था!"
  },
  {
    "shot": "s07",
    "text": "असल में रोशनी तो पीछे खड़े दादाजी के सिर पर जल रही थी!"
  },
  {
    "shot": "s08",
    "text": "दादाजी पकड़े गए, पर तभी पापा के कमरे से भी रोशनी चमकी…"
  }
],
};
