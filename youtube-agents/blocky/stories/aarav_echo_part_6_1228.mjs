// Story written automatically by Gemini (agents/blocky.py). Shots: aarav_echo_part_6_1228.shots.js (move library).
export const STORY = {
  name: "aarav_echo_part_6_1228",
  out: "aarav_echo_part_6_1228.mp4",
  endCard: "आरव कुएँ में उतरे या नहीं? भाग 7 के लिए Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+25%", pitch: "+8Hz" },
  music: { bar: 2.0 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s05", "s09"].map(at), poofs: ["s06"].map(at), hopefulAt: at("s06") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "सुनो! कुएँ की गूँज ने टॉपर विक्रम का नाम लिया!"
  },
  {
    "shot": "s02",
    "text": "दस साल पहले भाई के गायब होने का सच वही था!"
  },
  {
    "shot": "s03",
    "text": "सब हँस पड़े... F-रैंक का आरव टॉपर से लड़ेगा?"
  },
  {
    "shot": "s04",
    "text": "मैंने पूरे मैदान के सामने विक्रम को चुनौती दे दी!"
  },
  {
    "shot": "s05",
    "text": "उसने हमला किया... पर गूँज ने मुझे उसकी चाल पहले सुना दी!"
  },
  {
    "shot": "s06",
    "text": "एक ही वार में मैंने टॉपर को हरा दिया!"
  },
  {
    "shot": "s07",
    "text": "सब हैरान थे... तभी हारते ही विक्रम फुसफुसाया!"
  },
  {
    "shot": "s08",
    "text": "‘तुम्हारा भाई अभी भी उस कुएँ के नीचे है!’"
  },
  {
    "shot": "s09",
    "text": "आरव कुएँ में उतरे या नहीं? भाग 7 के लिए Follow करो!"
  }
],
};
