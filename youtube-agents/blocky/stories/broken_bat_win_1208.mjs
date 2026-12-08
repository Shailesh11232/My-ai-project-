// Story written automatically by Gemini (agents/blocky.py). Shots: broken_bat_win_1208.shots.js (move library).
export const STORY = {
  name: "broken_bat_win_1208",
  out: "broken_bat_win_1208.mp4",
  endCard: "किसे भेजोगे ये?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+20%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s04") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "मेरे पास सिर्फ एक टूटा हुआ बल्ला था। सब मुझ पर हंसते थे।"
  },
  {
    "shot": "s02",
    "text": "आज फाइनल मैच था। जीतने के लिए एक गेंद पर छह रन चाहिए थे।"
  },
  {
    "shot": "s03",
    "text": "गेंदबाज़ ने पूरी ताकत से गेंद फेंकी।"
  },
  {
    "shot": "s04",
    "text": "मैंने आँखें बंद कीं और बल्ला घुमा दिया।"
  },
  {
    "shot": "s05",
    "text": "गेंद सीधे स्टेडियम के बाहर जा गिरी।"
  },
  {
    "shot": "s06",
    "text": "सब हैरान थे। टूटा बल्ला बेकार नहीं होता, बस हौसला चाहिए।"
  },
  {
    "shot": "s07",
    "text": "क्या आपके पास भी ऐसा कोई खास पुराना दोस्त है?"
  }
],
};
