// Story written automatically by Gemini (agents/blocky.py). Shots: clever_golu_sweet_trick_1216.shots.js (move library).
export const STORY = {
  name: "clever_golu_sweet_trick_1216",
  out: "clever_golu_sweet_trick_1216.mp4",
  endCard: "आप होते तो क्या करते?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "तीसरी बार जब लाला ने गोलू को ठगा, तो सब पलट गया!"
  },
  {
    "shot": "s02",
    "text": "लाला रोज़ भारी डिब्बे के पैसे भी मिठाई में जोड़ता था।"
  },
  {
    "shot": "s03",
    "text": "मम्मी परेशान, 'गोलू, हर बार मिठाई कम क्यों निकलती है?'"
  },
  {
    "shot": "s04",
    "text": "गोलू कुछ नहीं बोला, बस घर से अपना खाली डिब्बा ले आया।"
  },
  {
    "shot": "s05",
    "text": "लाला से बोला, 'इस डिब्बे में पाँच सौ की मिठाई तौल दो!'"
  },
  {
    "shot": "s06",
    "text": "लाला मुस्कुराया और डिब्बा भरकर काउंटर पर रख दिया।"
  },
  {
    "shot": "s07",
    "text": "गोलू ने मिठाई जेब में डाली और खाली डिब्बा वापस दे दिया!"
  },
  {
    "shot": "s08",
    "text": "बोला, 'आपने डिब्बे के पैसे भी जोड़े थे, तो डिब्बा आपका!'"
  }
],
};
