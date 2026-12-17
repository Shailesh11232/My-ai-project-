// Short (9:16, about 50 s) cut from the 5-minute doomsday story: same town, cast, voices and choreography
// (shotsFile), with its own tighter script. Hook on the meteor, twist (the mayor locked out of his own bunker),
// the countdown, the moral, and a comment question that loops back to the opening.
const V = {
  golu: { engine: "edge", name: "hi-IN-SwaraNeural", rate: "+28%", pitch: "+14Hz" },
  dadaji: { name: "hi-IN-MadhurNeural", rate: "+6%", pitch: "-14Hz" },
  mayor: { name: "hi-IN-MadhurNeural", rate: "+18%", pitch: "-5Hz" },
  padosi: { name: "hi-IN-MadhurNeural", rate: "+20%", pitch: "+6Hz" },
};
const say = (who, voice, shot, text, more = {}) => ({ shot, who, voice, text, ...more });

export const STORY = {
  name: "doomsday_bunker_short_1217",
  shotsFile: "doomsday_bunker_1217",
  out: "doomsday_bunker_short_1217.mp4",
  endCard: "आप किसे बचाते?",
  voice: V.golu,
  timing: { lead: 0.05, gap: 0.24, tail: 2.6 },
  cast: { "गोलू": "#5fb0ff", "दादाजी": "#ffb347", "मेयर": "#d7dde8", "पड़ोसी": "#ffe14d" },
  sound: (shots) => {
    const S = (id) => shots.find((x) => x.id === id);
    const at = (id, re) => { const s = S(id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sections: [
        { at: 0, mood: "tense" },
        { at: S("flashback_mock").start, mood: "sad" },
        { at: S("hatch_reveal").start, mood: "hope" },
        { at: S("mayor_stuck").start, mood: "tense" },
        { at: S("morning_reveal").start, mood: "hope" },
      ],
      hopefulAt: S("morning_reveal").start,
      sirens: [{ t: 0.2, d: 5 }],
      rumbles: [{ t: S("golu_hand").start, d: S("golu_hand").end - S("golu_hand").start + 0.5 }],
      whooshes: [S("boom").lineStart],
      booms: [S("boom").lineStart + 0.05],
      ticks: [{ from: S("countdown").start, to: S("boom").lineStart, every: 0.5 }],
      sparkles: [at("hatch_reveal", /^दरवाज़ा/), at("morning_reveal", /^चमकती/)],
      poofs: [at("hatch_reveal", /^मिट्टी/), at("mayor_stuck", /^खोलो/)],
    };
  },
  lines: [
    { shot: "sky_meteor", text: "आज रात 12 बजे, इस शहर पर उल्कापिंड गिरेगा!" },
    say("मेयर", V.mayor, "mayor_ticket", "बंकर का टिकट, सिर्फ़ एक लाख रुपये!"),
    { shot: "flashback_mock", text: "मेरे दादाजी को सब पागल कहते थे।" },
    { shot: "hatch_reveal", text: "पर मिट्टी हटी… तो नीचे लोहे का दरवाज़ा था!" },
    say("दादाजी", V.dadaji, "dadaji_story3", "ये बंकर पूरे शहर के लिए है!"),
    say("मेयर", V.mayor, "mayor_stuck", "मेरा बंकर बंद है! कोई तो खोलो!"),
    say("पड़ोसी", V.padosi, "tf2_leave_him", "रहने दो! उसने भी तो हमें छोड़ा था!"),
    say("गोलू", V.golu, "golu_hand", "मेयर जी, मेरा हाथ पकड़िए!"),
    { shot: "countdown", text: "तीन… दो… एक…" },
    { shot: "boom", text: "धड़ाम!", pause: 0.3 },
    { shot: "morning_reveal", text: "सुबह तक, उल्कापिंड आसमान में ही चमकती चिंगारियाँ बन गया था!" },
    say("दादाजी", V.dadaji, "dadaji_end", "पागल वो नहीं जो गड्ढा खोदे… पागल वो है, जो सिर्फ़ अपने लिए खोदे।"),
    { shot: "final_question", text: "बंकर में एक ही सीट होती… आप किसे बचाते?" },
  ],
};
