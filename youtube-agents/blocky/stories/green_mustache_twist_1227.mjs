// Story written automatically by Gemini (agents/blocky.py). Shots: green_mustache_twist_1227.shots.js (move library).
export const STORY = {
  name: "green_mustache_twist_1227",
  out: "green_mustache_twist_1227.mp4",
  endCard: "आपके घर मलाई कौन चुराता है? कल का नया नियम… Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+25%", pitch: "+8Hz" },
  music: { bar: 2.0 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s01", "s05", "s08"].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "सुनो! दूध चुराते ही मूँछें हरी हो जाती हैं!"
  },
  {
    "shot": "s02",
    "text": "गली में ढोल बजा… और गोलू ने सारा दूध पी लिया!"
  },
  {
    "shot": "s03",
    "text": "दादाजी गुस्से में गोलू का मुँह देखने बाहर आए।"
  },
  {
    "shot": "s04",
    "text": "गोलू रोया, \"मम्मी! मैंने तो दूध छुआ भी नहीं!\""
  },
  {
    "shot": "s05",
    "text": "तभी धूप में मेरी खुद की हरी मूँछें दिखने लगीं!"
  },
  {
    "shot": "s06",
    "text": "असली बात ये थी… चाय का दूध मैंने ही चुराया था!"
  },
  {
    "shot": "s07",
    "text": "पर दादाजी ने गोलू का मलाई डोसा छीन लिया!"
  },
  {
    "shot": "s08",
    "text": "आपके घर मलाई कौन चुराता है? कल का नियम... Follow करो!"
  }
],
};
