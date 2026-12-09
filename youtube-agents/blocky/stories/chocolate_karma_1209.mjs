// Story written automatically by Gemini (agents/blocky.py). Shots: chocolate_karma_1209.shots.js (move library).
export const STORY = {
  name: "chocolate_karma_1209",
  out: "chocolate_karma_1209.mp4",
  endCard: "किसे भेजोगे ये?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+20%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: ["s01"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "ये महँगी चॉकलेट तेरे बस की नहीं! बी1 ने बच्चे को धक्का दिया।"
  },
  {
    "shot": "s02",
    "text": "उसने दुकान की सारी चॉकलेट्स खरीद लीं ताकि बच्चा देखता रहे।"
  },
  {
    "shot": "s03",
    "text": "घमंड में बी1 अपना पैसों का बटुआ वहीं बेंच पर भूल गया।"
  },
  {
    "shot": "s04",
    "text": "बच्चे ने बटुआ उठाकर तुरंत दुकानदार को दे दिया।"
  },
  {
    "shot": "s05",
    "text": "अंकल, इन पैसों से बची चॉकलेट्स सब बच्चों में बाँट दो!"
  },
  {
    "shot": "s06",
    "text": "बी1 जब भागते हुए वापस आया, सब मुस्कुरा रहे थे!"
  },
  {
    "shot": "s07",
    "text": "उसी के पैसों से सब बच्चे चॉकलेट का मज़ा ले रहे थे!"
  },
  {
    "shot": "s08",
    "text": "बी1 रोने लगा, पर दुकानदार बोला, पेमेंट तो तुमने की थी!"
  }
],
};
