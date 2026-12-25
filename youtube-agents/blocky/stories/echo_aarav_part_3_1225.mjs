// Story written automatically by Gemini (agents/blocky.py). Shots: echo_aarav_part_3_1225.shots.js (move library).
export const STORY = {
  name: "echo_aarav_part_3_1225",
  out: "echo_aarav_part_3_1225.mp4",
  endCard: "आरव आगे लड़े या भागे? भाग 4 के लिए Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s01", "s02", "s04"].map(at), poofs: [].map(at), hopefulAt: at("s06") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "F-रैंक की गूँज सुनने की शक्ति से मैंने छुपा दरवाज़ा खोल दिया!"
  },
  {
    "shot": "s02",
    "text": "कमरे में 10 साल से गायब भाई की पुरानी वर्दी रखी थी!"
  },
  {
    "shot": "s03",
    "text": "वर्दी के पास एक पुराना अधूरा पत्र मिला।"
  },
  {
    "shot": "s04",
    "text": "गूँज ने रोते हुए बोला, 'पत्र की आख़िरी लाइन पढ़ो, आरव!'"
  },
  {
    "shot": "s05",
    "text": "उसमें लिखा था—अकादमी के सबसे बड़े गुरु पर भरोसा मत करना!"
  },
  {
    "shot": "s06",
    "text": "मेरे रोंगटे खड़े हो गए, भाई का राज़ गुरुजी ही छुपा रहे थे!"
  },
  {
    "shot": "s07",
    "text": "तभी पीछे से गहरी आवाज़ आई—'आरव, तुमने सब देख लिया?'"
  },
  {
    "shot": "s08",
    "text": "दरवाज़े पर खुद अकादमी के गुरुजी खड़े थे!"
  },
  {
    "shot": "s09",
    "text": "आरव आगे लड़े या भागे? भाग 4 के लिए Follow करो!"
  }
],
};
