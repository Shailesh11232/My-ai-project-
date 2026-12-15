// Story written automatically by Gemini (agents/blocky.py). Shots: golu_broken_bat_1215.shots.js (move library).
export const STORY = {
  name: "golu_broken_bat_1215",
  out: "golu_broken_bat_1215.mp4",
  endCard: "किट में क्या था? बताओ!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s04") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "सब हँस रहे थे कि गोलू टूटे बल्ले से मोंटी की गेंद कैसे खेलेगा!"
  },
  {
    "shot": "s02",
    "text": "मोंटी ने चुनौती दी, 'एक रन भी बनाया तो मेरी नई किट तेरी!'"
  },
  {
    "shot": "s03",
    "text": "पहली तीन गेंदों पर गोलू खाता भी नहीं खोल पाया।"
  },
  {
    "shot": "s04",
    "text": "तभी दादाजी ने गोलू को हाथ से खास इशारा किया।"
  },
  {
    "shot": "s05",
    "text": "सब समझे गोलू डरा है, पर वो मोंटी की गेंद की स्विंग भांप रहा था!"
  },
  {
    "shot": "s06",
    "text": "आख़िरी गेंद पर गोलू ने टूटे बल्ले के किनारे से कट मारा और छक्का!"
  },
  {
    "shot": "s07",
    "text": "गोलू जीत गया, पर मोंटी की किट खोलते ही गोलू का चेहरा क्यों उड़ गया?"
  }
],
};
