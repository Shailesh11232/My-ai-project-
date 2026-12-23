// Story written automatically by Gemini (agents/blocky.py). Shots: aarav_f_rank_haveli_part1_1223.shots.js (move library).
export const STORY = {
  name: "aarav_f_rank_haveli_part1_1223",
  out: "aarav_f_rank_haveli_part1_1223.mp4",
  endCard: "आरव अंदर जाए या भागे? भाग 2 के लिए Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s05", "s07"].map(at), poofs: [].map(at), hopefulAt: at("s04") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "F-रैंक: मेरी गूँज सुनने की कमज़ोर शक्ति पर पूरी अकादमी हँस पड़ी।"
  },
  {
    "shot": "s02",
    "text": "सबको आग और बिजली मिली, और मुझे सिर्फ पुरानी आवाज़ें।"
  },
  {
    "shot": "s03",
    "text": "छोटी बहन के लिए मुझे यह सब चुपचाप सहना पड़ता है।"
  },
  {
    "shot": "s04",
    "text": "फिर रात को सजा के तौर पर मुझे बंद हवेली साफ़ करने भेजा।"
  },
  {
    "shot": "s05",
    "text": "अंधेरी हवेली के अंदर कदम रखते ही दीवारों से सैकड़ों गूँज गूँज उठीं।"
  },
  {
    "shot": "s06",
    "text": "तभी उन आवाज़ों में से मेरे गायब भाई की चीख सुनाई दी।"
  },
  {
    "shot": "s07",
    "text": "दस साल पहले खोया भाई बोला, 'आरव, मैं मरा नहीं हूँ।'"
  }
],
};
