// Story written automatically by Gemini (agents/blocky.py). Shots: golus_secret_gift_1219.shots.js (move library).
export const STORY = {
  name: "golus_secret_gift_1219",
  out: "golus_secret_gift_1219.mp4",
  endCard: "आप होते तो क्या करते?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s04") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "मम्मी के पर्स से पैसे गायब हुए तो सीधा गोलू पकड़ा गया!"
  },
  {
    "shot": "s02",
    "text": "\"तूने ही खिलौना लिया ना?\" मम्मी का गुस्सा भड़क उठा।"
  },
  {
    "shot": "s03",
    "text": "गोलू रोता रहा, पर नया चश्मा उसी के बस्ते से निकला!"
  },
  {
    "shot": "s04",
    "text": "तभी दादाजी बोले, \"रुक बहू! वो चश्मा मैंने ही मँगवाया था।\""
  },
  {
    "shot": "s05",
    "text": "मम्मी ने माफ़ी माँगी और मामला वहीं ख़त्म हो गया।"
  },
  {
    "shot": "s06",
    "text": "पर असली खेल तब खुला जब पर्स अलमारी में ही मिल गया..."
  },
  {
    "shot": "s07",
    "text": "और तब पता चला, गोलू ने अपनी गुल्लक से दादाजी का चश्मा ख़रीदा था!"
  }
],
};
