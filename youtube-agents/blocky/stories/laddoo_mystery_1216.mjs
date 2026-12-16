// Story written automatically by Gemini (agents/blocky.py). Shots: laddoo_mystery_1216.shots.js (move library).
export const STORY = {
  name: "laddoo_mystery_1216",
  out: "laddoo_mystery_1216.mp4",
  endCard: "क्या आपने सही गेस किया?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "शाम की चाय पर आखिरी बेसन का लड्डू गायब हो गया!"
  },
  {
    "shot": "s02",
    "text": "मम्मी ने गोलू को पकड़ा, क्योंकि उसके मुँह पर पीला निशान था!"
  },
  {
    "shot": "s03",
    "text": "पर गोलू बोला, \"मम्मी, ये तो मेरी ड्राइंग का पीला रंग है!\""
  },
  {
    "shot": "s04",
    "text": "सबका ध्यान दादाजी पर गया, जिनकी जेब से मीठी खुशबू आ रही थी!"
  },
  {
    "shot": "s05",
    "text": "दादाजी बोले, \"ये तो इलायची है, मैंने लड्डू नहीं खाया!\""
  },
  {
    "shot": "s06",
    "text": "तभी गोलू को खाली प्लेट के पास मम्मी का चश्मा मिला!"
  },
  {
    "shot": "s07",
    "text": "असली चोर मम्मी खुद थीं, जो लड्डू खाकर भूल गई थीं!"
  },
  {
    "shot": "s08",
    "text": "क्या आप पहली बार में असली चोर को पहचान पाए?"
  }
],
};
