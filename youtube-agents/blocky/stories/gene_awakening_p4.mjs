// Gene Awakening, Part 4 (9:16 Instagram Reel). Original series: year 2045, beast-gene awakening tests, a "Zero"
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
  name: "gene_awakening_p4",
  shotsFile: "gene_awakening",
  out: "gene_awakening_p4.mp4",
  endCard: "Follow for Part 5",
  voice: V.arjun,
  timing: { lead: 0.05, gap: 0.22, tail: 2.6 },
  cast: { "Arjun": "#c9a2ff", "Vikram": "#ffa040", "Kavya": "#ffe27a", "Anaya": "#ff9ad5", "Dev Baba": "#9fe0c0",
          "Announcer": "#d7dde8", "Maa": "#ffb3a0", "Teacher": "#a0c4ff" },
  sound: (shots) => {
    const S = (id) => shots.find((x) => x.id === id);
    const at = (id, re) => { const s = S(id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sections: [{ at: 0, mood: "tense" }, { at: S("p4_stall").start, mood: "calm" }, { at: S("p4_dev").start, mood: "tense" }, { at: S("p4_reveal").start, mood: "hope" }],
      whooshes: [at("p4_flicker", /^चमक/), S("p4_reveal").lineStart + 0.3],
      booms: [at("p4_cup", /^छूट/)],
      sparkles: [at("p4_reveal", /^हंटर/)],
    };
  },
  lines: [
    HOOK,
    N("p4_stall", "सुबह दुकान पर, रोज़ वाले देव बाबा चाय पी रहे थे।", "Subah dukaan par, roz waale Dev Baba chai pee rahe the."),
    N("p4_flicker", "चाय देते हुए, मेरी आँखें फिर से चमक उठीं।", "Chai dete hue, meri aankhein phir se chamak uthin."),
    N("p4_cup", "देव बाबा का कप हाथ से छूट गया।", "Dev Baba ka cup haath se chhoot gaya."),
    say("Dev Baba", V.dev, "p4_dev", "वो जीन… वो तो होना ही नहीं चाहिए।", "Woh gene... woh toh hona hi nahi chahiye."),
    say("Arjun", V.arjun, "p4_arjun_q", "बाबा, आप क्या जानते हो?", "Baba, aap kya jaante ho?"),
    say("Dev Baba", V.dev, "p4_reveal", "मैं सिर्फ़ चाय वाला ग्राहक नहीं… रिटायर्ड हंटर हूँ।", "Main sirf chai waala customer nahi... retired HUNTER hoon."),
    say("Dev Baba", V.dev, "p4_shadow", "तुम्हारे अंदर शैडो बीस्ट है। सीखा नहीं, तो वो तुम्हें खा जाएगा।", "Tumhare andar SHADOW BEAST hai. Seekha nahi, toh woh tumhein kha jaayega."),
    say("Dev Baba", V.dev, "p4_offer", "आज रात, पुराने मैदान में आना। अकेले।", "Aaj raat, purane maidaan mein aana. Akele."),
  ],
};
