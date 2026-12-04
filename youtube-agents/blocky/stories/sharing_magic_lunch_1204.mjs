// Story written automatically by Gemini (agents/blocky.py). Shots: sharing_magic_lunch_1204.shots.js (move library).
export const STORY = {
  name: "sharing_magic_lunch_1204",
  out: "sharing_magic_lunch_1204.mp4",
  endCard: "क्या आप लंच शेयर करते हैं?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+10%", pitch: "+15Hz" },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s01", "s06", "s07", "s08", "s09"].map(at), poofs: [].map(at), hopefulAt: at("s07") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "इस शहर में, अगर आप अपना खाना किसी से बाँटते हैं, तो जादू होता है!"
  },
  {
    "shot": "s02",
    "text": "हमारे स्कूल में सब अपना लंच अकेले खाते थे, ताकि जादू खो न जाए।"
  },
  {
    "shot": "s03",
    "text": "पर नया लड़का लियो हमेशा अकेला बैठता था। उसके पास लंच नहीं था।"
  },
  {
    "shot": "s04",
    "text": "कुछ बच्चे उसका मज़ाक उड़ा रहे थे, लेकिन मुझे बहुत दया आई।"
  },
  {
    "shot": "s05",
    "text": "मैंने अपना पसंदीदा पराठा निकालकर लियो की तरफ़ बढ़ा दिया।"
  },
  {
    "shot": "s06",
    "text": "और तभी! मेरे पूरे टिफिन से तेज़ और सुंदर रोशनी निकलने लगी!"
  },
  {
    "shot": "s07",
    "text": "लियो ख़ुशी से हँस पड़ा और हम दोनों ने साथ में खाना खाया।"
  },
  {
    "shot": "s08",
    "text": "यह देखकर बाकी बच्चों ने भी अपने टिफिन आपस में बाँटने शुरू कर दिए!"
  },
  {
    "shot": "s09",
    "text": "पूरा पार्क चमकती हुई रोशनी और बच्चों की खुशियों से भर गया।"
  },
  {
    "shot": "s10",
    "text": "याद रखना दोस्तो, बाँटने से सिर्फ़ खाना नहीं, प्यार भी बढ़ता है!"
  }
],
};
