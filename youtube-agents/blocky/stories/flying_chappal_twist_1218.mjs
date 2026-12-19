// Story written automatically by Gemini (agents/blocky.py). Shots: flying_chappal_twist_1218.shots.js (move library).
export const STORY = {
  name: "flying_chappal_twist_1218",
  out: "flying_chappal_twist_1218.mp4",
  endCard: "किसे भेजोगे ये? 😂",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "मम्मी की उड़ती चप्पल गोलू के मुँह पर लगने ही वाली थी!"
  },
  {
    "shot": "s02",
    "text": "पर सुबह दस बजे तक तो घर में सब बिल्कुल ठीक था!"
  },
  {
    "shot": "s03",
    "text": "तभी भारत का मैच शुरू हुआ और टीवी का रिमोट गायब हो गया।"
  },
  {
    "shot": "s04",
    "text": "गोलू ने दादाजी के कमरे में जाकर तकिया उठाया।"
  },
  {
    "shot": "s05",
    "text": "रिमोट तो मिला नहीं, पर मम्मी की ब्रांड न्यू साड़ी मिल गई!"
  },
  {
    "shot": "s06",
    "text": "दादाजी ने धूप रोकने के लिए साड़ी खिड़की पर टांग दी थी!"
  },
  {
    "shot": "s07",
    "text": "तभी पीछे मम्मी आ खड़ी हुईं और हवा में चप्पल लहराई!"
  },
  {
    "shot": "s08",
    "text": "पर ट्विस्ट ये था... वो चप्पल गोलू को नहीं, दादाजी को पड़ी!"
  }
],
};
