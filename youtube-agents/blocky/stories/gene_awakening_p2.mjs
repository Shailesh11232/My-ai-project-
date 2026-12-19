// Gene Awakening, Part 2 (9:16 Instagram Reel). Original series: year 2045, beast-gene awakening tests, a "Zero"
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
  name: "gene_awakening_p2",
  shotsFile: "gene_awakening",
  out: "gene_awakening_p2.mp4",
  endCard: "Follow for Part 3",
  voice: V.arjun,
  timing: { lead: 0.05, gap: 0.22, tail: 2.6 },
  cast: { "Arjun": "#c9a2ff", "Vikram": "#ffa040", "Kavya": "#ffe27a", "Anaya": "#ff9ad5", "Dev Baba": "#9fe0c0",
          "Announcer": "#d7dde8", "Maa": "#ffb3a0", "Teacher": "#a0c4ff" },
  sound: (shots) => {
    const S = (id) => shots.find((x) => x.id === id);
    const at = (id, re) => { const s = S(id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sections: [{ at: 0, mood: "tense" }, { at: S("p2_black").start, mood: "sad" }, { at: S("p2_teacher").start, mood: "calm" }, { at: S("p2_board").start, mood: "tense" }],
      rumbles: [{ t: S("p2_rift").start, d: 5 }],
      sirens: [{ t: S("p2_panic").start, d: 4 }],
      whooshes: [S("p2_rift").lineStart, at("p2_claw", /^पंजा/)],
      booms: [S("p2_rift").lineStart + 1.2, at("p2_claw", /^काला/), at("p2_board", /^तीस/)],
    };
  },
  lines: [
    HOOK,
    N("p2_rift", "दरार से एक राक्षस, सीधा हमारी गली में उतरा।", "Daraar se ek raakshas, seedha hamari gali mein utra."),
    N("p2_panic", "लोग भागे। अवेकन्ड फाइटर्स अभी बहुत दूर थे।", "Log bhaage. Awakened fighters abhi bahut door the."),
    say("Anaya", V.anaya, "p2_anaya", "भैया! बचाओ!", "Bhaiya! BACHAO!"),
    N("p2_runs", "मेरे पास कोई पावर नहीं थी… पर मैं रुका नहीं।", "Mere paas koi power nahi thi... par main ruka nahi."),
    say("Arjun", V.arjun, "p2_shield", "अनाया, मेरे पीछे रहो!", "Anaya, mere peeche raho!"),
    N("p2_claw", "राक्षस का पंजा उठा… और सब काला हो गया।", "Raakshas ka panja utha... aur sab kaala ho gaya."),
    N("p2_black", "मैं मर चुका था।", "Main mar chuka tha.", { pause: 0.4 }),
    say("Teacher", V.teacher, "p2_teacher", "अर्जुन! क्लास में सो रहे हो?", "Arjun! Class mein so rahe ho?", { pause: 0.3 }),
    N("p2_wake", "मैं ज़िंदा था? मैं… क्लास में था?", "Main zinda tha? Main... class mein tha?"),
    N("p2_board", "बोर्ड पर लिखा था… अवेकनिंग टेस्ट में तीस दिन बाकी।", "Board par likha tha... Awakening Test mein 30 DIN baaki."),
  ],
};
