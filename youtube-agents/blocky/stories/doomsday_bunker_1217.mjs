// Story — "इस शहर में आज रात 12 बजे उल्कापिंड गिरने वाला है… और बंकर सिर्फ़ अमीरों के लिए है"
// Doomsday roleplay (about 5 min, 16:9): the mayor sells bunker seats, everyone calls Dadaji mad for digging for
// 30 years, but he built a shelter for the whole town. Original script; every character has its own voice.
// Each line = one voice clip; `shot` = camera setup in doomsday_bunker_1217.shots.js; `who` = speaker label.
const V = {
  golu: { engine: "edge", name: "hi-IN-SwaraNeural", rate: "+28%", pitch: "+14Hz" },
  mom: { name: "hi-IN-SwaraNeural", rate: "+20%", pitch: "-4Hz" },
  dadaji: { name: "hi-IN-MadhurNeural", rate: "+6%", pitch: "-14Hz" },
  mayor: { name: "hi-IN-MadhurNeural", rate: "+18%", pitch: "-5Hz" },
  bunty: { name: "hi-IN-MadhurNeural", rate: "+30%", pitch: "+24Hz" },
  radio: { name: "hi-IN-MadhurNeural", rate: "+22%", pitch: "+0Hz" },
  padosan: { name: "hi-IN-SwaraNeural", rate: "+18%", pitch: "-12Hz" },
  padosi: { name: "hi-IN-MadhurNeural", rate: "+20%", pitch: "+6Hz" },
};
const say = (who, voice, shot, text, more = {}) => ({ shot, who, voice, text, ...more });

export const STORY = {
  name: "doomsday_bunker_1217",
  out: "doomsday_bunker_1217_long.mp4",
  format: "landscape",
  endCard: "आप किसे बचाते?",
  voice: V.golu,
  timing: { lead: 0.05, gap: 0.32, tail: 3.2 },
  cast: { "गोलू": "#5fb0ff", "मम्मी": "#c39bff", "दादाजी": "#ffb347", "मेयर": "#d7dde8", "बंटी": "#ff9a3c",
          "रेडियो": "#ff6a5a", "पड़ोसन": "#ff7f9a", "पड़ोसी": "#ffe14d" },
  sound: (shots) => {
    const S = (id) => shots.find((x) => x.id === id);
    const at = (id, re) => { const s = S(id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sections: [
        { at: 0, mood: "tense" },
        { at: S("dadaji_yard").start, mood: "calm" },
        { at: S("dadaji_story1").start, mood: "sad" },
        { at: S("golu_runs").start, mood: "hope" },
        { at: S("meteor_bigger").start, mood: "tense" },
        { at: S("bunker_wait").start, mood: "calm" },
        { at: S("morning_reveal").start, mood: "hope" },
      ],
      hopefulAt: S("morning_reveal").start,
      sirens: [{ t: 0.2, d: 7 }, { t: S("radio_news").start, d: 5 }, { t: S("ten_min").start, d: 6 }],
      rumbles: [{ t: S("meteor_bigger").start, d: 5 }, { t: S("run_back").start, d: S("run_back").end - S("run_back").start + 1 }],
      whooshes: [S("run_back").lineStart + 1.5, S("boom").lineStart],
      booms: [S("boom").lineStart + 0.05],
      ticks: [{ from: S("hud_intro").start, to: S("hud_intro").end, every: 0.5 }, { from: S("countdown").start, to: S("boom").lineStart, every: 0.5 }],
      sparkles: [at("hatch_reveal", /^दरवाज़ा/), at("morning_reveal", /^चमकती/), at("crowd_cheer_dadaji", /^तालियाँ/), at("glow_piece", /^हरा/)],
      poofs: [at("hatch_reveal", /^मिट्टी/), at("mayor_stuck", /^खोलो/)],
    };
  },
  lines: [
    // ---- the threat ----
    { shot: "sky_meteor", text: "इस शहर में आज रात 12 बजे, आसमान से एक उल्कापिंड गिरने वाला है।" },
    say("रेडियो", V.radio, "radio_news", "ज़रूरी सूचना! सभी लोग आधी रात से पहले किसी बंकर में पहुँच जाएँ!", { fx: "radio" }),
    { shot: "street_panic", text: "पूरा शहर सड़कों पर भागने लगा।" },
    say("मम्मी", V.mom, "mom_packing", "गोलू! जल्दी बैग उठाओ, हमें बंकर ढूँढना है!"),
    say("गोलू", V.golu, "golu_where", "पर मम्मी, हमारे शहर में तो कोई बंकर है ही नहीं!"),
    { shot: "hud_intro", text: "और ऊपर घड़ी चल रही थी… सिर्फ़ छह घंटे बाकी थे।" },
    // ---- the golden bunker ----
    say("मेयर", V.mayor, "mayor_stage", "घबराओ मत! मेरे पास शहर का इकलौता बंकर है!"),
    { shot: "crowd_cheer", text: "सब खुशी से चिल्लाए… पर फिर मेयर मुस्कुराया।" },
    say("मेयर", V.mayor, "mayor_ticket", "बस एक छोटी सी बात। एक सीट का टिकट, एक लाख रुपये!"),
    { shot: "crowd_shock", text: "पूरा शहर एकदम चुप हो गया।" },
    say("पड़ोसन", V.padosan, "tf1_plead", "एक लाख? हमारे पास तो खाने के पैसे भी मुश्किल से हैं!"),
    say("मेयर", V.mayor, "mayor_cold", "तो फिर ऊपर ही रहो। नियम तो नियम है!"),
    { shot: "rich_enter", text: "मेयर के अमीर दोस्त, पैसों के बोरे लेकर, सोने के दरवाज़े में उतर गए।" },
    say("मम्मी", V.mom, "mom_sad", "अब हम कहाँ जाएँगे, गोलू?"),
    { shot: "golu_angry", text: "मुझे पहली बार इतना डर लगा… और इतना गुस्सा भी।" },
    // ---- "mad" Dadaji ----
    { shot: "dadaji_yard", text: "तभी घर के पीछे से फावड़े की आवाज़ आई। ठक, ठक, ठक।", pause: 0.4 },
    { shot: "dadaji_digging", text: "मेरे दादाजी। जो पिछले तीस साल से घर के पीछे खुदाई कर रहे थे।" },
    { shot: "flashback_mock", text: "पूरा शहर उन्हें पागल बुड्ढा कहता था।" },
    say("बंटी", V.bunty, "flashback_bunty", "अरे गोलू, तेरे दादाजी फिर से गड्ढा खोद रहे हैं! हा हा!"),
    { shot: "flashback_golu_shame", text: "सच बताऊँ? मुझे भी उन पर शर्म आती थी।" },
    say("दादाजी", V.dadaji, "dadaji_calls", "गोलू! इधर आ बेटा। अब वक़्त आ गया है।"),
    say("गोलू", V.golu, "golu_confused", "कौन सा वक़्त, दादाजी? हमें तो भागना है!"),
    // ---- the secret ----
    { shot: "hatch_reveal", text: "दादाजी ने मिट्टी हटाई… और नीचे एक लोहे का दरवाज़ा था!" },
    say("गोलू", V.golu, "hatch_open", "दादाजी… ये क्या है?"),
    { shot: "bunker_inside", text: "अंदर एक बहुत बड़ा बंकर था। बिस्तर, खाना, पानी, सब कुछ!" },
    say("गोलू", V.golu, "bunker_golu_wow", "आपने ये सब… अकेले बनाया?"),
    say("दादाजी", V.dadaji, "dadaji_story1", "जब मैं तेरी उम्र का था, एक तूफ़ान ने हमारा पूरा गाँव उजाड़ दिया था।"),
    say("दादाजी", V.dadaji, "dadaji_story2", "उस रात किसी के पास छुपने की जगह नहीं थी। तब मैंने कसम खाई…"),
    say("दादाजी", V.dadaji, "dadaji_story3", "अगली बार, मेरे शहर का कोई भी इंसान बाहर नहीं रहेगा।"),
    { shot: "golu_tears", text: "मेरी आँखों में आँसू आ गए। जिन्हें सब पागल कहते थे…" },
    { shot: "golu_tears2", text: "वो तीस साल से पूरे शहर के लिए घर बना रहे थे।" },
    say("गोलू", V.golu, "golu_sorry", "सॉरी दादाजी। मैं भी आपको गलत समझता था।"),
    say("दादाजी", V.dadaji, "dadaji_hug", "कोई बात नहीं बेटा। अब जा, सबको बुला ला!"),
    // ---- calling the town ----
    { shot: "golu_runs", text: "मैं पूरी गली में दौड़ा, और हर दरवाज़ा खटखटाया।" },
    say("गोलू", V.golu, "golu_shout", "सब लोग दादाजी के घर चलो! वहाँ सबके लिए जगह है!"),
    say("पड़ोसी", V.padosi, "tf2_doubt", "उस पागल बुड्ढे के गड्ढे में? हा!"),
    say("गोलू", V.golu, "golu_defend", "वो पागल नहीं हैं! उन्होंने ये बंकर आप सबके लिए बनाया है!"),
    say("बंटी", V.bunty, "bunty_joins", "मैं गोलू पर भरोसा करता हूँ। चलो सब!"),
    { shot: "crowd_follows", text: "एक-एक करके, पूरा शहर दादाजी के घर की तरफ़ चल पड़ा।" },
    { shot: "meteor_bigger", text: "आसमान में उल्कापिंड अब चाँद से भी बड़ा दिख रहा था।" },
    { shot: "everyone_enters", text: "दादाजी दरवाज़े पर खड़े होकर, हर एक को अंदर भेज रहे थे।" },
    // ---- the last ten minutes ----
    { shot: "ten_min", text: "सिर्फ़ दस मिनट बाकी थे… तभी मैदान से एक चीख आई।", pause: 0.3 },
    say("मेयर", V.mayor, "mayor_stuck", "खोलो! कोई तो दरवाज़ा खोलो!"),
    { shot: "mayor_explain", text: "मेयर एक और पैसों का बोरा लेने बाहर आया था… और सोने का दरवाज़ा जाम हो गया!" },
    say("पड़ोसी", V.padosi, "tf2_leave_him", "रहने दो उसे! उसने भी तो हमें बाहर छोड़ा था!"),
    { shot: "golu_choice", text: "मेरे मन में भी यही आया… पर फिर मुझे दादाजी की बात याद आई।" },
    say("गोलू", V.golu, "golu_quote", "दादाजी ने कहा था, कोई भी इंसान बाहर नहीं रहेगा!"),
    { shot: "golu_runs_mayor", text: "मैं और बंटी मैदान की तरफ़ भागे।" },
    say("गोलू", V.golu, "golu_hand", "मेयर जी, मेरा हाथ पकड़िए! जल्दी!"),
    say("मेयर", V.mayor, "mayor_surprised", "तुम… मुझे बचाओगे? मैंने तो तुम्हें टिकट तक नहीं दिया…"),
    { shot: "run_back", text: "हम तीनों पूरी ताक़त से दौड़े। उल्कापिंड ठीक हमारे सिर के ऊपर था!" },
    { shot: "hatch_close", text: "हम जैसे ही अंदर कूदे, दादाजी ने दरवाज़ा बंद कर दिया।" },
    // ---- midnight ----
    { shot: "countdown", text: "तीन… दो… एक…", voice: { rate: "-25%" }, pause: 0.4 },
    { shot: "boom", text: "धड़ाम!", pause: 0.5 },
    { shot: "silence", text: "फिर… एकदम सन्नाटा।", pause: 1.2 },
    { shot: "bunker_wait", text: "पूरी रात हम सब साथ बैठे रहे। अमीर, गरीब, सब एक जैसे।" },
    { shot: "mayor_shares", text: "मेयर ने बोरे से पैसे नहीं, बिस्किट निकाले… और सबमें बाँट दिए।" },
    // ---- the morning ----
    { shot: "morning_hatch", text: "सुबह दादाजी ने धीरे से दरवाज़ा खोला…", pause: 0.4 },
    { shot: "morning_reveal", text: "उल्कापिंड आसमान में ही हज़ार टुकड़ों में टूट गया था! बस चमकती चिंगारियाँ गिरी थीं।" },
    { shot: "town_safe", text: "हमारा शहर बच गया था। और हम सब भी।" },
    say("मेयर", V.mayor, "mayor_apology", "दादाजी, मुझे माफ़ कर दीजिए। आज से ये पैसा सबके बंकर के लिए है।"),
    { shot: "crowd_cheer_dadaji", text: "उस दिन पूरे शहर ने पहली बार दादाजी के लिए तालियाँ बजाईं।" },
    say("गोलू", V.golu, "golu_end", "दादाजी, अब कोई आपको पागल नहीं कहेगा।"),
    say("दादाजी", V.dadaji, "dadaji_end", "पागल वो नहीं जो गड्ढा खोदे, बेटा। पागल वो है, जो सिर्फ़ अपने लिए खोदे।"),
    { shot: "glow_piece", text: "पर रुको… आँगन में गिरा एक टुकड़ा, अब भी हरा चमक रहा था…", pause: 0.4 },
    { shot: "final_question", text: "अगर बंकर में सिर्फ़ एक सीट होती… आप किसे बचाते? कमेंट में बताओ।" },
  ],
};
