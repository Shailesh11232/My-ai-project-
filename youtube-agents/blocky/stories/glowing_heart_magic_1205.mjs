// Story written automatically by Gemini (agents/blocky.py). Shots: glowing_heart_magic_1205.shots.js (move library).
export const STORY = {
  name: "glowing_heart_magic_1205",
  out: "glowing_heart_magic_1205.mp4",
  endCard: "क्या आपने कभी माफ़ किया है?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+10%", pitch: "+15Hz" },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s01", "s03", "s08", "s09"].map(at), poofs: [].map(at), hopefulAt: at("s06") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "इस शहर में अपनी पसंदीदा चीज़ बाँटने से इंसान सोने की तरह चमकने लगता है!"
  },
  {
    "shot": "s02",
    "text": "रोहन के पास शहर की सबसे सुंदर पतंग थी, जो उसे बहुत प्यारी थी।"
  },
  {
    "shot": "s03",
    "text": "सब बच्चे रोहन की चमक देखकर हैरान थे, क्योंकि वो कभी कंजूसी नहीं करता था।"
  },
  {
    "shot": "s04",
    "text": "पर उसका दोस्त समीर हमेशा रोहन से जलता था और उसकी चमक छीनना चाहता था।"
  },
  {
    "shot": "s05",
    "text": "एक दिन समीर ने धोखे से रोहन की वो पसंदीदा पतंग चुरा ली।"
  },
  {
    "shot": "s06",
    "text": "लेकिन समीर चमकने के बजाय पूरा धूसर और उदास हो गया!"
  },
  {
    "shot": "s07",
    "text": "रोहन ने जब समीर को रोते देखा, तो उसने मुस्कुराकर वो पतंग उसे दे दी।"
  },
  {
    "shot": "s08",
    "text": "उसी पल समीर का चेहरा भी रोहन की तरह तेज़ चमकने लगा!"
  },
  {
    "shot": "s09",
    "text": "क्योंकि असली चमक चीज़ छीनने से नहीं, दिल से माफ़ करने पर मिलती है।"
  }
],
};
