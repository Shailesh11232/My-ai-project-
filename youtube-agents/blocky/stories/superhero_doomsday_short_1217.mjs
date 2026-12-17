// Short (9:16, about 50 s) cut from the 5-minute superhero doomsday story: same cast, voices (1.6x) and
// choreography (shotsFile). Hook on the villain's disc, the twist (fear makes him grow), Dadaji's secret, the town
// standing together, and a comment question about superpowers that loops back to the opening.
const V = {
  golu: { engine: "edge", name: "hi-IN-SwaraNeural", rate: "+60%", pitch: "+14Hz" },
  dadaji: { name: "hi-IN-MadhurNeural", rate: "+33%", pitch: "-14Hz" },
  villain: { name: "hi-IN-MadhurNeural", rate: "+25%", pitch: "-30Hz" },
};
const say = (who, voice, shot, text, more = {}) => ({ shot, who, voice, text, ...more });

export const STORY = {
  name: "superhero_doomsday_short_1217",
  shotsFile: "superhero_doomsday_1217",
  out: "superhero_doomsday_short_1217.mp4",
  endCard: "आपकी सुपरपावर क्या होती?",
  voice: V.golu,
  timing: { lead: 0.05, gap: 0.22, tail: 2.6 },
  cast: { "गोलू": "#5fb0ff", "दादाजी": "#ffb347", "विनाशक": "#ff4d4d" },
  sound: (shots) => {
    const S = (id) => shots.find((x) => x.id === id);
    const at = (id, re) => { const s = S(id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sections: [
        { at: 0, mood: "tense" },
        { at: S("heroes_arrive").start, mood: "hope" },
        { at: S("villain_grows").start, mood: "tense" },
        { at: S("heroes_frozen").start, mood: "sad" },
        { at: S("dadaji_secret").start, mood: "calm" },
        { at: S("town_stands").start, mood: "hope" },
      ],
      hopefulAt: S("town_stands").start,
      rumbles: [{ t: 0.1, d: 4 }, { t: S("villain_grows").start, d: 4 }],
      whooshes: [S("disc_arrives").lineStart + 0.2, S("heroes_arrive").lineStart + 0.4, S("toofan_returns").lineStart + 0.4],
      booms: [at("heroes_arrive", /^रक्षक/)],
      sparkles: [at("toofan_returns", /^तूफ़ान/), at("villain_tiny", /^हथेली/)],
      poofs: [at("villain_tiny", /^छोटा/)],
    };
  },
  lines: [
    { shot: "disc_arrives", text: "आज दोपहर, आसमान से उतरा… विनाशक!" },
    say("विनाशक", V.villain, "villain_intro", "सूरज ढलने तक झुक जाओ, वरना पूरा शहर बर्फ़ बन जाएगा!", { fx: "villain" }),
    { shot: "heroes_arrive", text: "पर हमारे शहर के पास था… रक्षक दल!" },
    { shot: "villain_grows", text: "पर लोग जितना डरते, विनाशक उतना बड़ा होता जाता!" },
    { shot: "heroes_frozen", text: "और पूरा रक्षक दल… बर्फ़ बन गया।" },
    { shot: "golu_stands", text: "पूरा शहर झुक गया… सिवाय मेरे।" },
    say("गोलू", V.golu, "golu_no", "हीरो कभी झुकते नहीं!"),
    say("दादाजी", V.dadaji, "dadaji_secret", "वो डर से बड़ा होता है… और हिम्मत से छोटा!"),
    { shot: "town_stands", text: "फिर पूरा शहर, एक साथ खड़ा हो गया!" },
    { shot: "toofan_returns", text: "और तीस साल बाद, दादाजी फिर बने… तूफ़ान!" },
    { shot: "villain_tiny", text: "विनाशक इतना छोटा हुआ, कि मेरी हथेली पर समा गया!" },
    say("दादाजी", V.dadaji, "dadaji_moral", "सबसे बड़ी सुपरपावर है… साथ खड़े होना।"),
    say("गोलू", V.golu, "final_question", "आपकी सुपरपावर क्या होती? कमेंट में बताओ!"),
  ],
};
