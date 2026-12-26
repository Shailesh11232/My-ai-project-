// Story written automatically by Gemini (agents/blocky.py). Shots: stuck_shoes_golu_1226.shots.js (move library).
export const STORY = {
  name: "stuck_shoes_golu_1226",
  out: "stuck_shoes_golu_1226.mp4",
  endCard: "दादाजी ने डाँटा क्यों नहीं? कल का अजीब नियम... Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+25%", pitch: "+8Hz" },
  music: { bar: 2.0 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s07", "s08"].map(at), poofs: ["s02", "s05"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "रुको! 5 मिनट में ट्रेन, पर जूते चिपक गए!"
  },
  {
    "shot": "s02",
    "text": "इस शहर में चोरी छुपाते ही जूते ज़मीन से चिपक जाते हैं!"
  },
  {
    "shot": "s03",
    "text": "दादाजी की ट्रेन छूट रही थी, पर गोलू हिल नहीं पा रहा था!"
  },
  {
    "shot": "s04",
    "text": "मम्मी बोली, 'दवा कहाँ है?' गोलू चिल्लाया, 'गुम हो गई!'"
  },
  {
    "shot": "s05",
    "text": "झूठ बोलते ही उसके पैर ज़मीन में और गहरे धंस गए!"
  },
  {
    "shot": "s06",
    "text": "असल में गोलू ने दवा नहीं, दादाजी की टूटी घड़ी छुपाई थी!"
  },
  {
    "shot": "s07",
    "text": "दादाजी मुस्कुराए, गोलू को गले लगाया और चुपके से घड़ी ले ली।"
  },
  {
    "shot": "s08",
    "text": "दादाजी ने डाँटा क्यों नहीं? कल का अजीब नियम... Follow करो!"
  }
],
};
