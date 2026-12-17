// Story written automatically by Gemini (agents/blocky.py). Shots: dadaji_sweet_karma_1217.shots.js (move library).
export const STORY = {
  name: "dadaji_sweet_karma_1217",
  out: "dadaji_sweet_karma_1217.mp4",
  endCard: "किसे भेजोगे ये?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: ["s07"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "विक्की ने दादाजी की थाली से सारी काजू-कतली उड़ा ली!"
  },
  {
    "shot": "s02",
    "text": "और हँसते हुए बोला, 'बुढ़ापे में मीठा खाना सख्त मना है!'"
  },
  {
    "shot": "s03",
    "text": "गोलू ने देख लिया, लेकिन वो चुपचाप खड़ा रहा।"
  },
  {
    "shot": "s04",
    "text": "विक्की ने जैसे ही पहला टुकड़ा खाया, उसकी चीख निकल गई!"
  },
  {
    "shot": "s05",
    "text": "सबको लगा गोलू ने प्लेट में तीखी मिर्ची डाल दी।"
  },
  {
    "shot": "s06",
    "text": "पर असली खेल तो गोलू ने किया ही नहीं था!"
  },
  {
    "shot": "s07",
    "text": "दादाजी मुस्कुराए, उन्होंने खुद मिठाई की जगह कड़वा नीम छिपाया था!"
  },
  {
    "shot": "s08",
    "text": "अब विक्की दादाजी की थाली की तरफ आँख उठाकर भी नहीं देखता!"
  }
],
};
