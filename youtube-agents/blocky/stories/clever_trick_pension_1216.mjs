// Story written automatically by Gemini (agents/blocky.py). Shots: clever_trick_pension_1216.shots.js (move library).
export const STORY = {
  name: "clever_trick_pension_1216",
  out: "clever_trick_pension_1216.mp4",
  endCard: "किसे भेजोगे ये?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "लालची लाला ने दादाजी की पूरी पेंशन धोखे से ऐंठ ली!"
  },
  {
    "shot": "s02",
    "text": "गोलू चुपचाप लाला की दुकान गया और एक भारी डिब्बा रखा।"
  },
  {
    "shot": "s03",
    "text": "बोला, 'इसमें सोने का हार है, बस 5000 उधार दे दो!'"
  },
  {
    "shot": "s04",
    "text": "लाला के मन में लालच जागा और उसने तुरंत पैसे दे दिए।"
  },
  {
    "shot": "s05",
    "text": "गोलू पैसे लेकर भाग गया और लाला समझा उसने बड़ा माल ठग लिया!"
  },
  {
    "shot": "s06",
    "text": "पर असली कहानी तो अब शुरू हुई…"
  },
  {
    "shot": "s07",
    "text": "डिब्बे में सोना नहीं, लाला की खुद की चोरी की रसीद थी!"
  },
  {
    "shot": "s08",
    "text": "लाला के अपने ही 5000 से दादाजी की पेंशन वापस आ गई!"
  }
],
};
