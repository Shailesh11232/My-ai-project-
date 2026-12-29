// Story written automatically by Gemini (agents/blocky.py). Shots: samosa_whistle_rule_1229.shots.js (move library).
export const STORY = {
  name: "samosa_whistle_rule_1229",
  out: "samosa_whistle_rule_1229.mp4",
  endCard: "दादाजी की कान वाली रुई याद है? कल का नया अजीब नियम… Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+25%", pitch: "+8Hz" },
  music: { bar: 2.0 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: ["s07"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "सुनो! समोसा चुराते ही सिर पर तीखी सीटी बजती थी!"
  },
  {
    "shot": "s02",
    "text": "1994 में दादाजी रोज़ दोपहर कानों में रुई ठूँसकर सोते थे।"
  },
  {
    "shot": "s03",
    "text": "मम्मी ने गरम समोसे रखे, पर अचानक ज़ोरदार सीटी बज उठी!"
  },
  {
    "shot": "s04",
    "text": "मम्मी सीधे गोलू पर झपटीं, 'तूने समोसा चुराया ना?'"
  },
  {
    "shot": "s05",
    "text": "गोलू चीखा, 'मम्मी, मैंने तो प्लेट को छुआ तक नहीं!'"
  },
  {
    "shot": "s06",
    "text": "मम्मी बोलीं, 'अगर तू सच्चा है तो सीटी कौन बजा रहा है?'"
  },
  {
    "shot": "s07",
    "text": "तभी सच दिखा... सीटी गोलू नहीं, दादाजी की जेब में छुपा समोसा बजा रहा था!"
  },
  {
    "shot": "s08",
    "text": "दादाजी इसीलिए रुई लगाकर सो रहे थे! दादाजी पकड़े गए या नहीं? कल का नियम... Follow करो!"
  }
],
};
