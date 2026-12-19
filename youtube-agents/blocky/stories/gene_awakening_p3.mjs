// Gene Awakening, Part 3 (9:16 Instagram Reel). Original series: year 2045, beast-gene awakening tests, a "Zero"
// student who dies, wakes up 30 days earlier, and carries a secret Shadow Beast gene. Hindi voice at the 1.6x pace,
// captions in Roman Hinglish (`cap`), every part opens with the same hook and ends on a cliffhanger.
const V = {
  arjun: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+40%", pitch: "+8Hz" },
  vikram: { name: "hi-IN-MadhurNeural", rate: "+45%", pitch: "-8Hz" },
  kavya: { name: "hi-IN-SwaraNeural", rate: "+42%", pitch: "-2Hz" },
  anaya: { name: "hi-IN-SwaraNeural", rate: "+50%", pitch: "+40Hz" },
  dev: { name: "hi-IN-MadhurNeural", rate: "+22%", pitch: "-26Hz" },
  announcer: { name: "hi-IN-MadhurNeural", rate: "+38%", pitch: "-4Hz" },
  maa: { name: "hi-IN-SwaraNeural", rate: "+42%", pitch: "-8Hz" },
  teacher: { name: "hi-IN-MadhurNeural", rate: "+40%", pitch: "-16Hz" },
};
const say = (who, voice, shot, text, cap, more = {}) => ({ shot, who, voice, text, cap, ...more });
const N = (shot, text, cap, more = {}) => ({ shot, text, cap, ...more });   // Arjun narrating
const HOOK = N("hook_eyes", "सब ने मुझे ज़ीरो कहा… पर उन्हें नहीं पता था…", "Sab ne mujhe ZERO kaha... par unhe nahi pata tha...");

export const STORY = {
  name: "gene_awakening_p3",
  shotsFile: "gene_awakening",
  out: "gene_awakening_p3.mp4",
  endCard: "Follow for Part 4",
  voice: V.arjun,
  timing: { lead: 0.05, gap: 0.22, tail: 2.6 },
  cast: { "Arjun": "#c9a2ff", "Vikram": "#ffa040", "Kavya": "#ffe27a", "Anaya": "#ff9ad5", "Dev Baba": "#9fe0c0",
          "Announcer": "#d7dde8", "Maa": "#ffb3a0", "Teacher": "#a0c4ff" },
  sound: (shots) => {
    const S = (id) => shots.find((x) => x.id === id);
    const at = (id, re) => { const s = S(id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sections: [{ at: 0, mood: "tense" }, { at: S("p3_realize").start, mood: "calm" }, { at: S("p3_alone").start, mood: "sad" }, { at: S("p3_midnight").start, mood: "tense" }],
      rumbles: [{ t: S("p3_midnight").start, d: 5 }],
      ticks: [{ from: S("p3_midnight").start, to: S("p3_eyes").start, every: 0.5 }],
      booms: [at("p3_eyes", /^बैंगनी/)],
      sparkles: [at("p3_eyes", /^बैंगनी/)],
    };
  },
  lines: [
    HOOK,
    N("p3_realize", "मैं तीस दिन पीछे आ गया था… और मुझे सब याद था।", "Main 30 din peeche aa gaya tha... aur mujhe sab yaad tha."),
    say("Vikram", V.vikram, "p3_vikram", "ओए चाय वाले, रास्ता छोड़!", "Oye chai waale, raasta chhod!"),
    N("p3_same", "वही शब्द… वही दिन… सब दोबारा हो रहा था।", "Wahi shabd... wahi din... sab dobara ho raha tha."),
    say("Arjun", V.arjun, "p3_warn", "माँ, तीस दिन बाद आसमान फटेगा! हमें शहर छोड़ना होगा!", "Maa, 30 din baad aasmaan phatega! Humein shehar chhodna hoga!"),
    say("Maa", V.maa, "p3_maa", "पागल हो गया है क्या? पढ़ाई पर ध्यान दे!", "Paagal ho gaya hai kya? Padhai par dhyaan de!"),
    say("Anaya", V.anaya, "p3_anaya", "भैया फिर से सपना देख रहे हो!", "Bhaiya phir se sapna dekh rahe ho!"),
    N("p3_alone", "किसी ने मेरी बात नहीं मानी।", "Kisi ne meri baat nahi maani."),
    N("p3_midnight", "ठीक रात के बारह बजे… मेरे सीने में आग सी जलने लगी।", "Theek raat ke 12 baje... mere seene mein aag si jalne lagi."),
    N("p3_eyes", "और मेरी आँखें… बैंगनी हो गईं।", "Aur meri aankhein... PURPLE ho gayin.", { pause: 0.2 }),
  ],
};
