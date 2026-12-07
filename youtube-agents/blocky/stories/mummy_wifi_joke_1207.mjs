// Story written automatically by Gemini (agents/blocky.py). Shots: mummy_wifi_joke_1207.shots.js (move library).
export const STORY = {
  name: "mummy_wifi_joke_1207",
  out: "mummy_wifi_joke_1207.mp4",
  endCard: "किसे भेजोगे ये?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+20%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "अचानक वाई-फाई का लाल बत्ती जल उठा।"
  },
  {
    "shot": "s02",
    "text": "पापा बोले, कल ही तो रिचार्ज किया था!"
  },
  {
    "shot": "s03",
    "text": "मैंने तुरंत फोन में नेटवर्क चेक किया।"
  },
  {
    "shot": "s04",
    "text": "मम्मी किचन से बाहर आईं और मुस्कुराईं।"
  },
  {
    "shot": "s05",
    "text": "बोलीं, दो दिन से किसी ने बात नहीं की।"
  },
  {
    "shot": "s06",
    "text": "पासवर्ड पूछना है तो पहले चाय बनाओ।"
  },
  {
    "shot": "s07",
    "text": "हम सब एक-दूसरे को देखने लगे।"
  },
  {
    "shot": "s08",
    "text": "असली पासवर्ड तो अब किचन में मिलेगा!"
  }
],
};
