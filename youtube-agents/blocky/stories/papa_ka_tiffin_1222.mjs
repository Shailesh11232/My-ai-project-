// Story written automatically by Gemini (agents/blocky.py). Shots: papa_ka_tiffin_1222.shots.js (move library).
export const STORY = {
  name: "papa_ka_tiffin_1222",
  out: "papa_ka_tiffin_1222.mp4",
  endCard: "आपके पापा आपके लिए क्या छोड़ते हैं? कल की कहानी और भी इमोशनल है… Follow कर लो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s04") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "पापा हर रात चुपके से टिफिन छुपाकर कहाँ जाते थे?"
  },
  {
    "shot": "s02",
    "text": "मुझे लगा वे मेरे हिस्से की मिठाई खा रहे हैं।"
  },
  {
    "shot": "s03",
    "text": "तभी एक रात मैंने उनका पीछा करने की ठानी।"
  },
  {
    "shot": "s04",
    "text": "पापा ने सड़क किनारे एक भूखे बच्चे को खाना दिया।"
  },
  {
    "shot": "s05",
    "text": "पर असली सच तो ये था, वो खाना उनका खुद का था।"
  },
  {
    "shot": "s06",
    "text": "वे खुद भूखे रहकर दूसरों का पेट भरते थे।"
  },
  {
    "shot": "s07",
    "text": "अगली रात मैंने दो टिफिन पैक किए, एक उनके लिए।"
  }
],
};
