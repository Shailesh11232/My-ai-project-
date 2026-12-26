// Story written automatically by Gemini (agents/blocky.py). Shots: aarav_echoes_part4_1226.shots.js (move library).
export const STORY = {
  name: "aarav_echoes_part4_1226",
  out: "aarav_echoes_part4_1226.mp4",
  endCard: "क्या आरव की नई रैंक S बनेगी? भाग 5 के लिए Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+25%", pitch: "+8Hz" },
  music: { bar: 2.0 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s04", "s07"].map(at), poofs: ["s06"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "सुनो! गुरुजी की ठंडी आवाज़ ने मेरी साँसें रोक दीं!"
  },
  {
    "shot": "s02",
    "text": "उन्होंने चेतावनी दी, 'जो देखा, भूल जाओ... वरना F-रैंक भी नहीं बचेगी!'"
  },
  {
    "shot": "s03",
    "text": "अगले दिन सार्वजनिक परीक्षा में सब मेरा मज़ाक उड़ा रहे थे।"
  },
  {
    "shot": "s04",
    "text": "तभी ज़मीन के नीचे फँसी पुरानी गूँज मेरे कानों में गूँजी!"
  },
  {
    "shot": "s05",
    "text": "मैंने चिल्लाकर कहा, 'पीछे हटो! नीचे का जादुई जाल फटने वाला है!'"
  },
  {
    "shot": "s06",
    "text": "धमाका हुआ और सब बच गए... पहली बार पूरा मैदान चुप था!"
  },
  {
    "shot": "s07",
    "text": "पर तभी, मुख्य स्क्रीन पर मेरी F-रैंक अपने आप बदलने लगी!"
  },
  {
    "shot": "s08",
    "text": "क्या आरव की नई रैंक S बनेगी? भाग 5 के लिए Follow करो!"
  }
],
};
