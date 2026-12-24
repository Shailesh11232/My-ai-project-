// Story written automatically by Gemini (agents/blocky.py). Shots: aarav_echoes_part_2_1224.shots.js (move library).
export const STORY = {
  name: "aarav_echoes_part_2_1224",
  out: "aarav_echoes_part_2_1224.mp4",
  endCard: "आरव दरवाज़ा खोले या भागे? भाग 3 के लिए Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s03", "s05"].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "भाई की आवाज़ सुनकर मैं अँधेरी हवेली की गहराई में भागने लगा!"
  },
  {
    "shot": "s02",
    "text": "सब मेरी F-रैंक शक्ति पर हँसे थे, पर यही आवाज़ें रास्ता दिखा रही थीं।"
  },
  {
    "shot": "s03",
    "text": "पुरानी दीवारों से मेरे लापता भाई की चीखें साफ़ सुनाई दे रही थीं।"
  },
  {
    "shot": "s04",
    "text": "गूँज ने मुझे दीवार के एक टूटे पत्थर के पास ला खड़ा किया।"
  },
  {
    "shot": "s05",
    "text": "पत्थर हटाते ही पीछे एक भारी लोहे का छुपा दरवाज़ा दिखाई दिया!"
  },
  {
    "shot": "s06",
    "text": "दस साल पुरानी धूल में दरवाज़े की कुंडी पर ताज़ा निशान थे!"
  },
  {
    "shot": "s07",
    "text": "अचानक दरवाज़े के उस पार भारी कदमों की आहट हुई… कोई ज़िंदा इंसान अंदर है!"
  },
  {
    "shot": "s08",
    "text": "आरव दरवाज़ा खोले या वापस भागे? भाग 3 के लिए Follow करो!"
  }
],
};
