// Story written automatically by Gemini (agents/blocky.py). Shots: magic_promise_town_1202.shots.js (move library).
export const STORY = {
  name: "magic_promise_town_1202",
  out: "magic_promise_town_1202.mp4",
  endCard: "क्या तुम सच बोलोगे?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+10%", pitch: "+15Hz" },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s07", "s08", "s09"].map(at), poofs: [].map(at), hopefulAt: at("s06") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "इस शहर में हर एक झूठे वादे से रंग उड़ जाता है।"
  },
  {
    "shot": "s02",
    "text": "लियो ने अपनी बहन को कहा, मैं तुम्हारी टॉय कार कल वापस दूँगा।"
  },
  {
    "shot": "s03",
    "text": "पर लियो टॉय कार भूल गया, और खेलने पार्क चला गया।"
  },
  {
    "shot": "s04",
    "text": "अचानक लियो के हाथ का रंग फीका पड़ने लगा।"
  },
  {
    "shot": "s05",
    "text": "उसे याद आया उसने अपनी बहन से झूठा वादा किया था।"
  },
  {
    "shot": "s06",
    "text": "लियो भागा हुआ घर वापस आया।"
  },
  {
    "shot": "s07",
    "text": "उसने तुरंत अपनी बहन को टॉय कार दे दी और सॉरी बोला।"
  },
  {
    "shot": "s08",
    "text": "और जादू से लियो का रंग फिर से चमक उठा।"
  },
  {
    "shot": "s09",
    "text": "सच बोलने से हमेशा ज़िंदगी में चमक बनी रहती है।"
  }
],
};
