// Story written automatically by Gemini (agents/blocky.py). Shots: grandpas_gold_bangle_1222.shots.js (move library).
export const STORY = {
  name: "grandpas_gold_bangle_1222",
  out: "grandpas_gold_bangle_1222.mp4",
  endCard: "कंगन किसने चुराया होगा? गोलू या मम्मी? सही जवाब दो और कल का नया रहस्य जानने के लिए Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s04") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "दादाजी की तिजोरी से सोने का पुराना कंगन रातों-रात गायब हो गया!"
  },
  {
    "shot": "s02",
    "text": "शक की सुई सीधी गोलू पर गई क्योंकि उसके पास नए खिलौने थे।"
  },
  {
    "shot": "s03",
    "text": "पर मम्मी को दादाजी की कुर्सी के पास एक अजीब सुराग मिला।"
  },
  {
    "shot": "s04",
    "text": "वो कंगन चोरी नहीं हुआ था, बल्कि किसी ने गिरवी रखा था!"
  },
  {
    "shot": "s05",
    "text": "असली चोर कोई और नहीं, खुद दादाजी थे जो अपनी पुरानी डायरी छुपा रहे थे।"
  },
  {
    "shot": "s06",
    "text": "उन्होंने वो कंगन बेचकर चुपके से गोलू की स्कूल की फीस भरी थी।"
  },
  {
    "shot": "s07",
    "text": "पर क्या आप जानते हैं कि दादाजी ने वो कंगन पहली बार किसे दिया था?"
  }
],
};
