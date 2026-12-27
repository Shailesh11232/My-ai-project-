// Story written automatically by Gemini (agents/blocky.py). Shots: aarav_echo_part5_1227.shots.js (move library).
export const STORY = {
  name: "aarav_echo_part5_1227",
  out: "aarav_echo_part5_1227.mp4",
  endCard: "आरव गुरुजी का सामना करे या भागे? भाग 6 के लिए Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+25%", pitch: "+8Hz" },
  music: { bar: 2.0 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s01"].map(at), poofs: ["s04"].map(at), hopefulAt: at("s06") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "रुको! मेरी F-रैंक बदलकर E-रैंक हो गई!"
  },
  {
    "shot": "s02",
    "text": "सब हैरान थे, पर साथी छात्र जलन में जल रहे थे।"
  },
  {
    "shot": "s03",
    "text": "शाम को मोंटी ने मुझे पुराने भुतहा कुएँ के पास घेर लिया।"
  },
  {
    "shot": "s04",
    "text": "'F-रैंक वाले, अब कुएँ की गहराई नाप!' कहकर धक्का दिया।"
  },
  {
    "shot": "s05",
    "text": "ज़मीन पर गिरते ही, गहरे कुएँ से अजीब गूँज उठी..."
  },
  {
    "shot": "s06",
    "text": "वो गूँज 10 साल पुरानी उस खौफनाक रात की थी!"
  },
  {
    "shot": "s07",
    "text": "भाई की रोती आवाज़ आई... 'गुरुजी, मुझे मत मारो!'"
  },
  {
    "shot": "s08",
    "text": "मेरा दिल दहल गया... भाई का असली मुजरिम गुरुजी ही थे!"
  },
  {
    "shot": "s09",
    "text": "आरव गुरुजी का सामना करे या भागे? भाग 6 के लिए Follow करो!"
  }
],
};
