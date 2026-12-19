// Story written automatically by Gemini (agents/blocky.py). Shots: slow_bike_race_genius_1219.shots.js (move library).
export const STORY = {
  name: "slow_bike_race_genius_1219",
  out: "slow_bike_race_genius_1219.mp4",
  endCard: "किसे भेजोगे ये? 🤔",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: ["s05"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "धीमी साइकिल रेस से ठीक पहले गोलू की साइकिल की चैन टूट गई!"
  },
  {
    "shot": "s02",
    "text": "सब हँसे, \"बिना चैन के ये रेस कैसे जीतेगा?\""
  },
  {
    "shot": "s03",
    "text": "सीटी बजते ही सब आगे बढ़े, पर गोलू वहीं खड़ा रहा!"
  },
  {
    "shot": "s04",
    "text": "सबको लगा वो हार गया, पर रेस में जो सबसे पीछे रहे वही जीतता!"
  },
  {
    "shot": "s05",
    "text": "एक-एक करके सब बैलेंस खोकर ज़मीन पर गिर पड़े।"
  },
  {
    "shot": "s06",
    "text": "असली बात ये थी... दादाजी ने ही जानबूझकर चैन निकाली थी!"
  },
  {
    "shot": "s07",
    "text": "बिना चैन के गोलू बिना हिले सबसे देर तक खड़ा रहा और जीत गया!"
  },
  {
    "shot": "s08",
    "text": "दादाजी का ये धांसू दिमाग़ किसे भेजोगे?"
  }
],
};
