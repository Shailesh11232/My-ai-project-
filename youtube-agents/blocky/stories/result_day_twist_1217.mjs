// Story written automatically by Gemini (agents/blocky.py). Shots: result_day_twist_1217.shots.js (move library).
export const STORY = {
  name: "result_day_twist_1217",
  out: "result_day_twist_1217.mp4",
  endCard: "आपके घर कौन डांट खाता है?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "गोलू का रिज़ल्ट आते ही मम्मी बेलन लेकर खड़ी हो गईं!"
  },
  {
    "shot": "s02",
    "text": "डरकर गोलू ने मार्कशीट दादाजी के डिब्बे में छुपा दी।"
  },
  {
    "shot": "s03",
    "text": "दादाजी डिब्बा खोलकर चिल्लाए, 'मेरा पोता तो टॉपर है!'"
  },
  {
    "shot": "s04",
    "text": "तभी मम्मी ने कागज़ छीना और दादाजी को देखकर हँसने लगीं।"
  },
  {
    "shot": "s05",
    "text": "असली बात तो ये थी, दादाजी ने अपनी पुरानी फेल मार्कशीट निकाल ली थी!"
  },
  {
    "shot": "s06",
    "text": "दादाजी की पोल खुली तो गोलू चुपके से भागने लगा..."
  },
  {
    "shot": "s07",
    "text": "पर मम्मी बोलीं, 'गोलू, तू तो सच में क्लास में फर्स्ट आया है!'"
  },
  {
    "shot": "s08",
    "text": "अब गोलू मिठाई खा रहा है और दादाजी कान पकड़कर खड़े हैं!"
  }
],
};
