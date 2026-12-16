// Story written automatically by Gemini (agents/blocky.py). Shots: radio_secret_twist_1216.shots.js (move library).
export const STORY = {
  name: "radio_secret_twist_1216",
  out: "radio_secret_twist_1216.mp4",
  endCard: "किसे भेजोगे ये?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s04") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "रात के दो बजे पुलिस के सामने दादाजी चिल्लाए, 'यही है वो चोर!'"
  },
  {
    "shot": "s02",
    "text": "पर दोपहर तक सब ठीक था, जब दादी का पुराना रेडियो गायब हुआ।"
  },
  {
    "shot": "s03",
    "text": "मम्मी गोलू पर चिल्लाईं, 'तूने ही कबाड़ी को बेचा होगा!'"
  },
  {
    "shot": "s04",
    "text": "गोलू रोता रहा, पर दादाजी ने गुस्से में पुलिस बुला ली।"
  },
  {
    "shot": "s05",
    "text": "पुलिस ने पूछा, 'दादाजी, इतने पुराने टूटे रेडियो के लिए पुलिस?'"
  },
  {
    "shot": "s06",
    "text": "तभी गोलू आगे आया और रेडियो की पुरानी कैसेट निकाली।"
  },
  {
    "shot": "s07",
    "text": "और दादाजी रो पड़े—गोलू चोरी नहीं, दादी की लोरी बचा रहा था!"
  }
],
};
