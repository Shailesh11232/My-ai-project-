// Story — "इस शहर में मज़ाक उड़ाया… तो सिर पर बकरी के सींग निकल आते हैं!" (9:16, about 35 s)
// Sample for the owner's review (Dec 19 plan): a NEW magic rule with a bad consequence + family comedy at home, the
// two formats that broke 1,000 views on our account. The family: गोलू, पापा, मम्मी, दादाजी. Voices at 1.6x.
const V = {
  narr: { engine: "edge", name: "hi-IN-SwaraNeural", rate: "+55%", pitch: "+2Hz" },
  golu: { name: "hi-IN-SwaraNeural", rate: "+60%", pitch: "+14Hz" },
  goluGoat: { name: "hi-IN-SwaraNeural", rate: "+35%", pitch: "+30Hz" },
  papa: { name: "hi-IN-MadhurNeural", rate: "+45%", pitch: "-2Hz" },
  papaGoat: { name: "hi-IN-MadhurNeural", rate: "+30%", pitch: "+12Hz" },
  mummy: { name: "hi-IN-SwaraNeural", rate: "+50%", pitch: "-4Hz" },
  dadaji: { name: "hi-IN-MadhurNeural", rate: "+33%", pitch: "-14Hz" },
};
const say = (who, voice, shot, text, more = {}) => ({ shot, who, voice, text, ...more });

export const STORY = {
  name: "mazak_seeng_1219",
  out: "mazak_seeng_1219.mp4",
  endCard: "किसे भेजोगे ये?",
  voice: V.narr,
  timing: { lead: 0.05, gap: 0.22, tail: 2.6 },
  cast: { "गोलू": "#5fb0ff", "पापा": "#8fd3ff", "मम्मी": "#c39bff", "दादाजी": "#ffb347" },
  sound: (shots) => {
    const S = (id) => shots.find((x) => x.id === id);
    const at = (id, re) => { const s = S(id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sections: [{ at: 0, mood: "hope" }, { at: S("dadaji_twist").start, mood: "sad" }, { at: S("ending").start, mood: "hope" }],
      hopefulAt: S("ending").start,
      poofs: [at("hook", /^सींग/), at("papa_horns", /^सींग/)],
      sparkles: [at("horns_gone", /^ग़ायब/)],
      whooshes: [at("hook", /^सींग/) - 0.1, at("papa_horns", /^सींग/) - 0.1],
    };
  },
  lines: [
    { shot: "hook", text: "इस शहर में किसी का मज़ाक उड़ाया… तो सिर पर बकरी के सींग निकल आते हैं!" },
    say("गोलू", V.golu, "golu_joke", "दादाजी, ये डब्बा फ़ोन? म्यूज़ियम से लाए हो क्या?"),
    say("गोलू", V.goluGoat, "golu_goat", "मैं… मैं… मैं-मैं-मैं!", { fx: "goat" }),
    say("पापा", V.papa, "papa_laugh", "हा हा हा! हमारा गोलू तो बकरी बन गया!"),
    { shot: "papa_horns", text: "और अगले ही पल… पापा के भी सींग निकल आए!" },
    say("पापा", V.papaGoat, "papa_goat", "अरे… मैं-मैं-मैं!", { fx: "goat" }),
    say("मम्मी", V.mummy, "mummy", "अब समझे? इस घर में मज़ाक उड़ाओगे, तो मैं-मैं ही करोगे!"),
    say("गोलू", V.golu, "golu_sorry", "सॉरी दादाजी… आपका फ़ोन सबसे अच्छा है।"),
    { shot: "horns_gone", text: "माफ़ी माँगते ही… सींग ग़ायब!" },
    say("दादाजी", V.dadaji, "dadaji_twist", "इसी फ़ोन से मैंने तुम्हारी दादी को, पहला मैसेज भेजा था।", { pause: 0.2 }),
    { shot: "ending", text: "आपके घर में सबसे ज़्यादा मज़ाक कौन उड़ाता है? उसे ये वीडियो भेजो!" },
  ],
};
