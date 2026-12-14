// Story written automatically by Gemini (agents/blocky.py). Shots: grandpa_glasses_mystery_1214.shots.js (move library).
export const STORY = {
  name: "grandpa_glasses_mystery_1214",
  out: "grandpa_glasses_mystery_1214.mp4",
  endCard: "क्या आपके दादाजी भी ऐसे हैं?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: ["s06"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "दादाजी का चश्मा टूटते ही, मम्मी ने गोलू को पकड़ा!"
  },
  {
    "shot": "s02",
    "text": "'आज तो तेरी खैर नहीं!' मम्मी गुस्से में लाल हो गईं।"
  },
  {
    "shot": "s03",
    "text": "गोलू भागते हुए चिल्लाया, 'मैंने तो चश्मे को छुआ भी नहीं!'"
  },
  {
    "shot": "s04",
    "text": "तभी पार्क के बेंच पर दादाजी चुपके से मुस्कुरा रहे थे।"
  },
  {
    "shot": "s05",
    "text": "मम्मी ने पूछा, 'पापाजी, आप बिना चश्मे के यहाँ क्यों बैठे हैं?'"
  },
  {
    "shot": "s06",
    "text": "असली बात तो ये थी, दादाजी खुद चश्मे पर बैठ गए थे!"
  },
  {
    "shot": "s07",
    "text": "और इल्ज़ाम गोलू पर डाल दिया ताकि नया टीवी मिल सके!"
  },
  {
    "shot": "s08",
    "text": "सच्चाई पता चलते ही गोलू हँस पड़ा और दादाजी भाग खड़े हुए!"
  }
],
};
