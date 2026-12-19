// Story written automatically by Gemini (agents/blocky.py). Shots: cricket_ball_aata_1219.shots.js (move library).
export const STORY = {
  name: "cricket_ball_aata_1219",
  out: "cricket_ball_aata_1219.mp4",
  endCard: "किसे भेजोगे ये?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "गली में तीन गेंदें गुम हुईं, पर तीसरी गेंद का ठिकाना हँसा देगा!"
  },
  {
    "shot": "s02",
    "text": "पहली गेंद नाली में गिरी, तो गोलू ने डंडे से निकाली।"
  },
  {
    "shot": "s03",
    "text": "दूसरी गेंद पार्क में गई, जहाँ दादाजी अख़बार में लपेटकर बैठ गए।"
  },
  {
    "shot": "s04",
    "text": "गोलू ने तीसरी गेंद हवा में उड़ाई, सीधे घर के आँगन में!"
  },
  {
    "shot": "s05",
    "text": "धड़ाम की आवाज़ आई, सबको लगा मम्मी का गमला फूट गया।"
  },
  {
    "shot": "s06",
    "text": "मम्मी बाहर निकलीं, गेंद उनके ताज़े गुँथे आटे में धँसी थी!"
  },
  {
    "shot": "s07",
    "text": "मम्मी ने बेलन तानकर कहा, 'आज पराठे में गेंद का तड़का लगेगा!'"
  },
  {
    "shot": "s08",
    "text": "किसके घर में गेंद जाने पर ऐसी डाँट पड़ती है?"
  }
],
};
