// Story written automatically by Gemini (agents/blocky.py). Shots: aarav_part_7_1229.shots.js (move library).
export const STORY = {
  name: "aarav_part_7_1229",
  out: "aarav_part_7_1229.mp4",
  endCard: "आरव दरवाज़ा तोड़े या आगे बढ़े? भाग 8 के लिए Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+25%", pitch: "+8Hz" },
  music: { bar: 2.0 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s04", "s07"].map(at), poofs: ["s08"].map(at), hopefulAt: at("s06") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "सुनो! विक्रम की उस फुसफुसाहट ने मेरे होश उड़ा दिए!"
  },
  {
    "shot": "s02",
    "text": "उसने कहा… मेरा गायब भाई अकादमी के नीचे है।"
  },
  {
    "shot": "s03",
    "text": "मैं अँधेरे में अकादमी के सीक्रेट तहख़ाने में उतरा।"
  },
  {
    "shot": "s04",
    "text": "नीचे पहुँचते ही मेरी F-रैंक गूँज-शक्ति जाग उठी!"
  },
  {
    "shot": "s05",
    "text": "पुरानी दीवारों से 10 साल पुरानी चीखें आ रही थीं!"
  },
  {
    "shot": "s06",
    "text": "पर सबसे गहरी गूँज… आज ही की थी!"
  },
  {
    "shot": "s07",
    "text": "वो मेरे बड़े भाई के ज़िंदा साँस लेने की आवाज़ थी!"
  },
  {
    "shot": "s08",
    "text": "तभी पीछे का भारी लोहे का दरवाज़ा धड़ाम से बंद हुआ!"
  },
  {
    "shot": "s09",
    "text": "आरव दरवाज़ा तोड़े या आगे बढ़े? भाग 8 के लिए Follow करो!"
  }
],
};
