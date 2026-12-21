// Story written automatically by Gemini (agents/blocky.py). Shots: free_sweets_drum_1221.shots.js (move library).
export const STORY = {
  name: "free_sweets_drum_1221",
  out: "free_sweets_drum_1221.mp4",
  endCard: "गोलू की जगह आप क्या बहाना बनाते? कल का नियम और भी खतरनाक है… Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s03"].map(at), poofs: ["s07"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "गली के लाउडस्पीकर से गूंजा—मुफ्त मिठाई खाई तो जूते ढोल बजेंगे!"
  },
  {
    "shot": "s02",
    "text": "चालाक गोलू मुस्कुराया और अपने जूते उतारकर हलवाई की दुकान पहुँचा।"
  },
  {
    "shot": "s03",
    "text": "उसने नंगे पैर चुपचाप गरमा-गरम रसगुल्ले उड़ा लिए।"
  },
  {
    "shot": "s04",
    "text": "कोई आवाज़ नहीं हुई, गोलू नियम को हरा चुका था।"
  },
  {
    "shot": "s05",
    "text": "वो सीना तानकर घर पहुँचा और चैन की साँस ली।"
  },
  {
    "shot": "s06",
    "text": "पर असली कहानी तो अब शुरू हुई थी…"
  },
  {
    "shot": "s07",
    "text": "गोलू के कदम पड़ते ही ज़मीन ढोल की तरह धमकने लगी!"
  },
  {
    "shot": "s08",
    "text": "मम्मी डंडा लेकर दौड़ी—गोलू, अब ज़रा हमारे सामने भी नाचो!"
  }
],
};
