// Story #4 (Hindi) — "कछुआ" (The Turtle). Sports drama, no magic rule.
// The slowest kid trains for the big race, leads for the first time, then turns back to help the champion who fell.
// Original script. Each line = one voice clip; `shot` = camera setup in kachhua_race.shots.js.
export const STORY = {
  name: "kachhua_race",
  out: "kachhua_race_hindi.mp4",
  endCard: "आप रुकते या जीतते?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+12%", pitch: "+18Hz" },
  sound: (shots) => {
    const at = (id, re) => { const s = shots.find((x) => x.id === id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sparkles: [at("ravi", /^जीतता/), at("cheer", /^तालियाँ/)],
      poofs: [at("fall", /^गिरा/), at("trip", /^गिर/)],
      hopefulAt: shots.find((s) => s.id === "together").lineStart - 0.3,
    };
  },
  lines: [
    { shot: "slow",     text: "मैं पूरे स्कूल में सबसे धीमा था। सब मुझे कछुआ बुलाते थे।" },
    { shot: "ravi",     text: "और रवि सबसे तेज़ था। हर साल रेस वही जीतता था।" },
    { shot: "decide",   text: "इस साल मैंने ठान लिया। मैं भी दौड़ूँगा।" },
    { shot: "day",      text: "हर सुबह, दादाजी के साथ।" },
    { shot: "night",    text: "हर रात, स्ट्रीट लैंप के नीचे।" },
    { shot: "fall",     text: "गिरा, उठा, फिर दौड़ा।" },
    { shot: "start",    text: "और फिर आया रेस का दिन।" },
    { shot: "ahead",    text: "पहली बार, मैं सबसे आगे था। सब हैरान थे।" },
    { shot: "trip",     text: "तभी पीछे से आवाज़ आई। रवि गिर गया था।" },
    { shot: "choice",   text: "फ़िनिश लाइन बस दस कदम दूर थी। मैं रुका, और वापस मुड़ा।" },
    { shot: "together", text: "मैंने रवि को उठाया, और हम दोनों साथ में दौड़े।" },
    { shot: "cheer",    text: "हम आख़िरी आए। पर पूरा शहर हमारे लिए तालियाँ बजा रहा था।" },
    { shot: "ending",   text: "उस दिन के बाद, किसी ने मुझे कछुआ नहीं बुलाया। अब रवि रोज़ मेरे साथ दौड़ता है।" },
  ],
};
