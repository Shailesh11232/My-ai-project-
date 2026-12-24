// Story written automatically by Gemini (agents/blocky.py). Shots: midnight_room_secret_1224.shots.js (move library).
export const STORY = {
  name: "midnight_room_secret_1224",
  out: "midnight_room_secret_1224.mp4",
  endCard: "क्या आप भी अँधेरे से डरते हो? कल की कहानी के लिए Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: ["s06"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "रात 12 बजे मैं डंडा उठाए भूत का सामना कर रहा था!"
  },
  {
    "shot": "s02",
    "text": "पर 5 घंटे पहले तक सब ठीक था, जब तक बिजली नहीं गई।"
  },
  {
    "shot": "s03",
    "text": "अँधेरे कमरे से अचानक भारी कदमों और पायलों की आवाज़ आई!"
  },
  {
    "shot": "s04",
    "text": "दादाजी चिल्लाए, 'गोलू मत जा, उस पुराने कमरे में साया है!'"
  },
  {
    "shot": "s05",
    "text": "मैं काँपते हाथों से दरवाज़ा खोल अंदर घुसा, सामने काली परछाईं थी!"
  },
  {
    "shot": "s06",
    "text": "मैंने आँखें बंद करके डंडा चलाया... तभी अचानक लाइट आ गई!"
  },
  {
    "shot": "s07",
    "text": "सामने मम्मी और दादाजी सरप्राइज केक लिए हँस रहे थे!"
  },
  {
    "shot": "s08",
    "text": "क्या आप भी अँधेरे से डरते हो? कमेंट करो और कल के लिए फॉलो करो!"
  }
],
};
