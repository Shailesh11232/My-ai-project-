// Gene Awakening, Part 1 (9:16 Instagram Reel). Original series: year 2045, beast-gene awakening tests, a "Zero"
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
  name: "gene_awakening_p1",
  shotsFile: "gene_awakening",
  out: "gene_awakening_p1.mp4",
  endCard: "Follow for Part 2",
  voice: V.arjun,
  timing: { lead: 0.05, gap: 0.22, tail: 2.6 },
  cast: { "Arjun": "#c9a2ff", "Vikram": "#ffa040", "Kavya": "#ffe27a", "Anaya": "#ff9ad5", "Dev Baba": "#9fe0c0",
          "Announcer": "#d7dde8", "Maa": "#ffb3a0", "Teacher": "#a0c4ff" },
  sound: (shots) => {
    const S = (id) => shots.find((x) => x.id === id);
    const at = (id, re) => { const s = S(id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sections: [{ at: 0, mood: "tense" }, { at: S("p1_test").start, mood: "hope" }, { at: S("p1_zero").start, mood: "sad" }, { at: S("p1_crack").start, mood: "tense" }],
      rumbles: [{ t: 0.1, d: 3 }, { t: S("p1_crack").start, d: 4 }],
      whooshes: [S("p1_vikram_test").lineStart, S("p1_kavya_test").lineStart],
      booms: [at("p1_zero", /^ज़ीरो/), at("p1_crack", /^फट/)],
      sparkles: [at("p1_kavya_test", /^एस/)],
    };
  },
  lines: [
    HOOK,
    N("p1_world", "साल 2045. आसमान में दरारें खुलती थीं, और उनसे राक्षस आते थे।", "Saal 2045. Aasmaan mein daraarein khulti thin, aur unse raakshas aate the."),
    N("p1_test", "बारहवीं में हर स्टूडेंट को एक बीस्ट जीन का इंजेक्शन मिलता है।", "12th mein har student ko ek BEAST GENE ka injection milta hai."),
    say("Announcer", V.announcer, "p1_vikram_test", "विक्रम मल्होत्रा… टाइगर जीन… रैंक ए!", "Vikram Malhotra... TIGER gene... Rank A!", { fx: "radio" }),
    say("Announcer", V.announcer, "p1_kavya_test", "काव्या शाह… ईगल जीन… रैंक एस!", "Kavya Shah... EAGLE gene... Rank S!", { fx: "radio" }),
    N("p1_arjun_pod", "फिर मेरी बारी आई। दिल ज़ोर से धड़क रहा था…", "Phir meri baari aayi. Dil zor se dhadak raha tha..."),
    say("Announcer", V.announcer, "p1_zero", "अर्जुन राठौड़… रैंक… ज़ीरो।", "Arjun Rathod... Rank... ZERO.", { fx: "radio", pause: 0.3 }),
    say("Vikram", V.vikram, "p1_laugh", "ज़ीरो? चाय वाले का लड़का, चाय ही बेचेगा!", "ZERO? Chai waale ka ladka, chai hi bechega!"),
    N("p1_shame", "पूरा स्कूल हँस रहा था… और मैं कुछ नहीं कर पाया।", "Poora school hans raha tha... aur main kuch nahi kar paaya."),
    N("p1_stall", "उस रात, चाय की दुकान पर अनाया ने मेरा हाथ पकड़ा।", "Us raat, chai ki dukaan par Anaya ne mera haath pakda."),
    say("Anaya", V.anaya, "p1_anaya", "भैया, आप मेरे लिए हमेशा हीरो हो।", "Bhaiya, aap mere liye hamesha HERO ho."),
    N("p1_crack", "तभी… आसमान फट गया।", "Tabhi... aasmaan PHAT gaya.", { pause: 0.2 }),
  ],
};
