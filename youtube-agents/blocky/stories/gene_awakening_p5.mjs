// Gene Awakening, Part 5 (9:16 Instagram Reel). Original series: year 2045, beast-gene awakening tests, a "Zero"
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
  name: "gene_awakening_p5",
  shotsFile: "gene_awakening",
  out: "gene_awakening_p5.mp4",
  endCard: "Follow for Part 6",
  voice: V.arjun,
  timing: { lead: 0.05, gap: 0.22, tail: 2.6 },
  cast: { "Arjun": "#c9a2ff", "Vikram": "#ffa040", "Kavya": "#ffe27a", "Anaya": "#ff9ad5", "Dev Baba": "#9fe0c0",
          "Announcer": "#d7dde8", "Maa": "#ffb3a0", "Teacher": "#a0c4ff" },
  sound: (shots) => {
    const S = (id) => shots.find((x) => x.id === id);
    const at = (id, re) => { const s = S(id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sections: [{ at: 0, mood: "tense" }, { at: S("p5_field").start, mood: "hope" }, { at: S("p5_watch").start, mood: "tense" }],
      whooshes: [at("p5_focus", /^आज़ाद/)],
      booms: [at("p5_punch", /^मुक्का/), at("p5_punch", /^टुकड़े/)],
      rumbles: [{ t: S("p5_focus").start, d: 3 }],
    };
  },
  lines: [
    HOOK,
    N("p5_field", "उस रात से, देव बाबा ने मुझे हर रात ट्रेन किया।", "Us raat se, Dev Baba ne mujhe har raat train kiya."),
    N("p5_montage", "दौड़… मुक्के… और अंधेरे को काबू करना।", "Daud... mukke... aur andhere ko kaabu karna."),
    say("Dev Baba", V.dev, "p5_dummy", "ये डमी बी रैंक फाइटर्स के लिए है। हिला कर दिखाओ।", "Yeh dummy B RANK fighters ke liye hai. Hila kar dikhao."),
    N("p5_focus", "मैंने आँखें बंद कीं… और शैडो को आज़ाद किया।", "Maine aankhein band keen... aur SHADOW ko aazaad kiya."),
    N("p5_punch", "एक मुक्का… और डमी के दो टुकड़े!", "Ek mukka... aur dummy ke DO TUKDE!"),
    say("Dev Baba", V.dev, "p5_dev_shock", "बी रैंक की डमी… एक ही मुक्के में?", "B rank ki dummy... ek hi mukke mein?"),
    N("p5_watch", "पर पेड़ के पीछे… कोई और भी देख रहा था।", "Par ped ke peeche... koi aur bhi dekh raha tha."),
    say("Vikram", V.vikram, "p5_vikram", "चाय वाले का लड़का… अब तेरा राज़ सबको पता चलेगा।", "Chai waale ka ladka... ab tera RAAZ sabko pata chalega."),
  ],
};
