// Story written automatically by Gemini (agents/blocky.py). Shots: cycle_race_truth_1223.shots.js (move library).
export const STORY = {
  name: "cycle_race_truth_1223",
  out: "cycle_race_truth_1223.mp4",
  endCard: "मोंटी को क्या सज़ा मिलनी चाहिए? कल की कहानी के लिए Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: ["s08"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "मम्मी चिल्लाई, 'गोलू, तुमने दादाजी की पुरानी साइकिल तोड़ी!'"
  },
  {
    "shot": "s02",
    "text": "मोंटी हँसा, 'हाँ चाची! गोलू कल रात गैरेज में औज़ार छुपा रहा था।'"
  },
  {
    "shot": "s03",
    "text": "मोंटी बोला, 'गोलू रेस हारने के डर से ब्रेक तोड़ रहा था!'"
  },
  {
    "shot": "s04",
    "text": "गोलू चुपचाप खड़ा रहा, पर मोंटी की जेब से कुछ गिरा।"
  },
  {
    "shot": "s05",
    "text": "दादाजी ने ज़मीन से ग्रीस लगा हुआ पेंच उठा लिया!"
  },
  {
    "shot": "s06",
    "text": "गोलू बोला, 'मम्मी, मैं तो दादाजी की साइकिल ठीक कर रहा था!'"
  },
  {
    "shot": "s07",
    "text": "दादाजी हँसे, 'गोलू इसी साइकिल से रेस जीत भी गया!'"
  },
  {
    "shot": "s08",
    "text": "तभी मम्मी चिल्लाई, 'मोंटी! तुमने दादाजी की पुरानी साइकिल तोड़ी!'"
  }
],
};
