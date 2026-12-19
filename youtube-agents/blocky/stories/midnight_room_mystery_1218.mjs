// Story written automatically by Gemini (agents/blocky.py). Shots: midnight_room_mystery_1218.shots.js (move library).
export const STORY = {
  name: "midnight_room_mystery_1218",
  out: "midnight_room_mystery_1218.mp4",
  endCard: "छत पर कौन था? कमेंट करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "रात के बारह बजे दादाजी के कमरे से डरावनी खटपट आने लगी।"
  },
  {
    "shot": "s02",
    "text": "गोलू ने हिम्मत करके टॉर्च उठाई और दरवाज़ा खोला।"
  },
  {
    "shot": "s03",
    "text": "सामने एक बड़ी परछाई दीवार पर रेंग रही थी!"
  },
  {
    "shot": "s04",
    "text": "मम्मी पीछे से चिल्लाई, 'गोलू रुक जा, वहाँ भूत है!'"
  },
  {
    "shot": "s05",
    "text": "गोलू ने डरते-डरते तुरंत लाइट ऑन कर दी..."
  },
  {
    "shot": "s06",
    "text": "सामने दादाजी चुपके से एक पिल्ले को दूध पिला रहे थे!"
  },
  {
    "shot": "s07",
    "text": "सब हँस पड़े, तभी बाहर छत से फिर वही खटपट होने लगी!"
  },
  {
    "shot": "s08",
    "text": "दादाजी बोले, 'पिल्ला तो यहाँ है... तो छत पर कौन है?'"
  }
],
};
