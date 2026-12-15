// Story written automatically by Gemini (agents/blocky.py). Shots: dadajis_silent_sacrifice_1215.shots.js (move library).
export const STORY = {
  name: "dadajis_silent_sacrifice_1215",
  out: "dadajis_silent_sacrifice_1215.mp4",
  endCard: "किसे भेजोगे ये वीडियो?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "दादाजी रोज़ रात को अलमारी से पैसे क्यों निकालते थे?"
  },
  {
    "shot": "s02",
    "text": "गोलू को लगा दादाजी को कोई बुरी आदत लग गई है।"
  },
  {
    "shot": "s03",
    "text": "एक दिन गोलू ने चुपके से दादाजी का पीछा किया।"
  },
  {
    "shot": "s04",
    "text": "देखा तो दादाजी गोलू के लिए नई साइकिल खरीद रहे थे!"
  },
  {
    "shot": "s05",
    "text": "गोलू मुस्कुराया कि दादाजी उसे कितना प्यार करते हैं।"
  },
  {
    "shot": "s06",
    "text": "पर असली कहानी तो दुकान वाले ने बताई..."
  },
  {
    "shot": "s07",
    "text": "दादाजी अपनी आख़िरी पुरानी घड़ी बेचकर किश्तें भर रहे थे!"
  },
  {
    "shot": "s08",
    "text": "क्या आपके दादाजी ने भी ऐसा त्याग किया है?"
  }
],
};
