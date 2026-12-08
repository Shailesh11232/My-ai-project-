// Story written automatically by Gemini (agents/blocky.py). Shots: school_trophy_mystery_1208.shots.js (move library).
export const STORY = {
  name: "school_trophy_mystery_1208",
  out: "school_trophy_mystery_1208.mp4",
  endCard: "क्या आप सही चोर पहचान पाए?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+20%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "स्कूल से सोने की ट्रॉफी अचानक गायब हो गई!"
  },
  {
    "shot": "s02",
    "text": "शक तीन दोस्तों पर था—लियाओ, रीना और बंटी।"
  },
  {
    "shot": "s03",
    "text": "रीना के पास बड़ा बैग था और बंटी के जूतों पर पेंट था।"
  },
  {
    "shot": "s04",
    "text": "और लियाओ की जेब में सिर्फ एक लंबा धागा मिला।"
  },
  {
    "shot": "s05",
    "text": "सब रीना पर चिल्लाए कि ट्रॉफी उसी के बैग में है!"
  },
  {
    "shot": "s06",
    "text": "लेकिन तभी मैंने दिखाया—ट्रॉफी तो खिड़की के बाहर धागे से लटकी थी!"
  },
  {
    "shot": "s07",
    "text": "लियाओ ने ही धागे से ट्रॉफी छिपाई और बंटी पर झूठा पेंट डाला!"
  },
  {
    "shot": "s08",
    "text": "क्या आप असली चोर को पहले ही पहचान गए थे?"
  }
],
};
