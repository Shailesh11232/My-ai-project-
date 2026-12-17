// Story — "विनाशक आया, पूरा शहर झुक गया… पर एक बच्चा नहीं!" (about 5 min, 16:9)
// Original superhero doomsday story for the week a big superhero film opens: our own villain (विनाशक, who grows
// with fear and shrinks with courage), our own hero team (रक्षक दल: बिजली, भीमा, परी) and Dadaji's secret past as
// तूफ़ान. No characters, names or designs from any film or comic. Voices run at 1.6x (the user's choice): the
// narrator speaks at +60% and every other voice is 1.25x faster than in the bunker story.
const V = {
  golu: { engine: "edge", name: "hi-IN-SwaraNeural", rate: "+60%", pitch: "+14Hz" },
  mom: { name: "hi-IN-SwaraNeural", rate: "+50%", pitch: "-4Hz" },
  dadaji: { name: "hi-IN-MadhurNeural", rate: "+33%", pitch: "-14Hz" },
  mayor: { name: "hi-IN-MadhurNeural", rate: "+48%", pitch: "-5Hz" },
  bunty: { name: "hi-IN-MadhurNeural", rate: "+62%", pitch: "+24Hz" },
  villain: { name: "hi-IN-MadhurNeural", rate: "+25%", pitch: "-30Hz" },
  tiny: { name: "hi-IN-MadhurNeural", rate: "+55%", pitch: "+45Hz" },
  bijli: { name: "hi-IN-SwaraNeural", rate: "+50%", pitch: "+2Hz" },
  bheema: { name: "hi-IN-MadhurNeural", rate: "+38%", pitch: "-22Hz" },
  pari: { name: "hi-IN-SwaraNeural", rate: "+55%", pitch: "+22Hz" },
};
const say = (who, voice, shot, text, more = {}) => ({ shot, who, voice, text, ...more });
const VIL = { fx: "villain" };

export const STORY = {
  name: "superhero_doomsday_1217",
  out: "superhero_doomsday_1217_long.mp4",
  format: "landscape",
  endCard: "आपकी सुपरपावर क्या होती?",
  voice: V.golu,
  timing: { lead: 0.05, gap: 0.26, tail: 3.2 },
  cast: { "गोलू": "#5fb0ff", "मम्मी": "#c39bff", "दादाजी": "#ffb347", "मेयर": "#d7dde8", "बंटी": "#ff9a3c",
          "विनाशक": "#ff4d4d", "बिजली": "#ffe14d", "भीमा": "#9db4ff", "परी": "#ff8fd0" },
  sound: (shots) => {
    const S = (id) => shots.find((x) => x.id === id);
    const at = (id, re) => { const s = S(id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sections: [
        { at: 0, mood: "tense" },
        { at: S("golu_smile").start, mood: "hope" },
        { at: S("bijli_warn").start, mood: "tense" },
        { at: S("heroes_frozen").start, mood: "sad" },
        { at: S("dadaji_hand").start, mood: "calm" },
        { at: S("golu_shout").start, mood: "hope" },
        { at: S("villain_flees").start, mood: "calm" },
        { at: S("sunset_win").start, mood: "hope" },
        { at: S("night_eyes").start, mood: "tense" },
        { at: S("final_question").start, mood: "hope" },
      ],
      hopefulAt: S("sunset_win").start,
      sirens: [{ t: S("crowd_panic").start, d: 5 }],
      rumbles: [{ t: 0.1, d: 6 }, { t: S("villain_grows").start, d: 5 }, { t: S("final_attack").start, d: 4 }],
      whooshes: [S("disc_arrives").lineStart + 0.3, S("heroes_arrive").lineStart + 0.4, at("freeze_car", /^उँगली/), at("freeze_bijli", /^किरण/),
        S("toofan_returns").lineStart + 0.5, S("villain_flees").lineStart + 0.6],
      booms: [at("bijli_attack", /^वार/), at("bheema_punch", /^मुक्का/), S("final_attack").lineStart + 0.3, S("final_attack").lineStart + 2.2],
      ticks: [{ from: S("villain_wins").start, to: S("golu_stands").end, every: 0.5 }],
      sparkles: [at("suit_reveal", /^सूट/), at("ice_melts", /^पिघलने/), at("toofan_returns", /^तूफ़ान/), at("golu_badge", /^हीरो/), S("sunset_win").lineStart + 1],
      poofs: [at("heroes_arrive", /^रक्षक/), at("villain_tiny", /^छोटा/)],
    };
  },
  lines: [
    // ---- the villain arrives ----
    { shot: "red_sky", text: "उस दिन, ठीक दोपहर बारह बजे… हमारे शहर का आसमान अचानक लाल हो गया।" },
    { shot: "disc_arrives", text: "बादलों को चीरकर एक उड़न-तश्तरी नीचे उतरी… और उस पर खड़ा था… विनाशक!" },
    say("विनाशक", V.villain, "villain_intro", "सुनो, शहर वालो! सूरज ढलने तक मेरे आगे झुक जाओ… वरना ये पूरा शहर, हमेशा के लिए बर्फ़ बन जाएगा!", VIL),
    { shot: "freeze_car", text: "उसने बस एक उँगली उठाई… और सड़क पर खड़ी गाड़ी, पल भर में बर्फ़ बन गई!" },
    { shot: "crowd_panic", text: "लोग चीखने लगे, भागने लगे। पूरा शहर डर से काँप रहा था।" },
    { shot: "golu_smile", text: "पर मैं मुस्कुरा रहा था। क्योंकि हमारे शहर के पास कुछ ऐसा था, जो किसी और शहर के पास नहीं था…" },
    // ---- the hero team ----
    { shot: "heroes_arrive", text: "आसमान में तीन रोशनियाँ चमकीं… और ज़मीन पर उतरा, रक्षक दल!" },
    { shot: "crowd_cheer", text: "पूरा शहर ख़ुशी से चिल्ला उठा… रक्षक दल! रक्षक दल!" },
    { shot: "bijli_intro", text: "बिजली… जिसके हाथों से असली बिजली निकलती थी।" },
    { shot: "bheema_intro", text: "भीमा… जो एक हाथ से पूरा ट्रक उठा लेता था।" },
    { shot: "pari_intro", text: "और परी… जो हवा में उड़ती थी, और अपनी चमकती ढाल से किसी को भी बचा लेती थी।" },
    say("गोलू", V.golu, "golu_fan", "भीमा भैया! मैं आपका सबसे बड़ा फ़ैन हूँ! देखो, मैंने भी केप पहना है!"),
    say("भीमा", V.bheema, "bheema_golu", "शाबाश, छोटे हीरो! अब पीछे रहो, और देखो असली लड़ाई कैसे होती है!"),
    say("बिजली", V.bijli, "bijli_warn", "विनाशक! ये शहर हमारा है। अभी के अभी वापस चले जाओ!"),
    say("विनाशक", V.villain, "villain_laugh", "हा हा हा! तीन छोटे हीरो, मुझे रोकेंगे? आओ… कोशिश करके देखो!", VIL),
    // ---- the first battle ----
    { shot: "bijli_attack", text: "बिजली ने पूरी ताक़त से वार किया। पूरा आसमान चमक उठा!" },
    { shot: "villain_absorbs", text: "पर विनाशक ने उसकी बिजली को, अपने सीने के लाल पत्थर में सोख लिया!" },
    say("विनाशक", V.villain, "villain_returns", "शुक्रिया, बिजली! अब ये बिजली… मेरी है!", VIL),
    { shot: "bheema_punch", text: "फिर भीमा ने ज़मीन पर ऐसा मुक्का मारा, कि पूरा मैदान हिल गया!" },
    { shot: "villain_grows", text: "पर तभी कुछ अजीब हुआ। लोग जितना डरते… विनाशक उतना ही बड़ा होता जाता!" },
    say("विनाशक", V.villain, "villain_fear", "हाँ! डरो! और डरो! तुम्हारा डर ही मेरी असली ताक़त है!", VIL),
    { shot: "freeze_bijli", text: "उसने बर्फ़ की नीली किरण छोड़ी… और बिजली, वहीं जम गई।" },
    { shot: "freeze_bheema", text: "भीमा उसे बचाने दौड़ा… पर वो भी बर्फ़ बन गया।" },
    say("परी", V.pari, "pari_saves", "गोलू, नीचे झुको!"),
    { shot: "pari_frozen", text: "परी ने अपनी ढाल से मुझे बचा लिया… और ख़ुद बर्फ़ बन गई।" },
    { shot: "heroes_frozen", text: "हमारा रक्षक दल… हार चुका था।", pause: 0.3 },
    // ---- the town bows ----
    say("गोलू", V.golu, "golu_tears", "नहीं… ऐसा नहीं हो सकता… भीमा भैया!"),
    { shot: "bheema_eyes", text: "बर्फ़ के अंदर से भी, भीमा भैया की आँखें मुझे देख रही थीं।" },
    say("मेयर", V.mayor, "mayor_bows", "महाराज विनाशक! हम हार मानते हैं! देखिए, मैं सबसे पहले झुक गया!"),
    { shot: "crowd_bows", text: "एक-एक करके, पूरा शहर उसके आगे झुकने लगा।" },
    say("विनाशक", V.villain, "villain_wins", "सूरज ढलते ही… ये शहर मेरा होगा!", VIL),
    { shot: "golu_stands", text: "सब झुक गए… सिवाय एक बच्चे के।" },
    say("मम्मी", V.mom, "mom_pulls", "गोलू! झुक जा बेटा, वरना वो तुझे भी जमा देगा!"),
    say("गोलू", V.golu, "golu_no", "नहीं मम्मी। भीमा भैया कहते हैं, हीरो कभी झुकते नहीं।"),
    // ---- Dadaji's secret ----
    { shot: "dadaji_hand", text: "तभी किसी ने मेरे कंधे पर हाथ रखा। वो दादाजी थे।" },
    say("दादाजी", V.dadaji, "dadaji_proud", "शाबाश, गोलू। तूने वो किया, जो तीस साल में कोई नहीं कर पाया।"),
    { shot: "trunk_open", text: "दादाजी मुझे घर ले गए, और एक पुराना बक्सा खोला।" },
    { shot: "suit_reveal", text: "उसमें एक चमकता हुआ सूट था… और उस पर लिखा था… 'त'!" },
    say("गोलू", V.golu, "golu_shock", "दादाजी… आप तूफ़ान हो? हमारे शहर के पहले सुपरहीरो?!"),
    say("दादाजी", V.dadaji, "dadaji_past", "हाँ बेटा। तीस साल पहले भी विनाशक आया था। मैं उससे अकेला लड़ा… और हार गया।"),
    say("दादाजी", V.dadaji, "dadaji_story", "उस दिन के बाद, मैंने ये सूट इस बक्से में बंद कर दिया। पर हारकर, मैंने उसका एक राज़ जाना था।"),
    say("दादाजी", V.dadaji, "dadaji_secret", "वो डर से बड़ा होता है… और हिम्मत से छोटा। पर एक आदमी की हिम्मत काफ़ी नहीं। पूरा शहर साथ खड़ा हो, तभी वो हारेगा।"),
    // ---- the town stands up ----
    say("गोलू", V.golu, "golu_shout", "सुनो सब! डरना बंद करो! वो हमारे डर से ही बड़ा हो रहा है! अकेले-अकेले हम छोटे हैं… पर साथ मिलकर, हम उससे बड़े हैं!"),
    say("बंटी", V.bunty, "bunty_stands", "मैं गोलू के साथ हूँ!"),
    say("मम्मी", V.mom, "mom_stands", "और मैं भी! आज मेरी कढ़ाई बोलेगी!"),
    { shot: "town_stands", text: "फिर एक-एक करके… पूरा शहर उठ खड़ा हुआ। सबने एक-दूसरे का हाथ पकड़ लिया।" },
    say("मेयर", V.mayor, "mayor_joins", "अरे रुको, रुको! मैं भी खड़ा हो रहा हूँ! कोई मेरा भी हाथ पकड़ो!"),
    { shot: "villain_shrinks", text: "और विनाशक… छोटा होने लगा!" },
    say("विनाशक", V.villain, "villain_panic", "नहीं! ये क्या हो रहा है? डरो मुझसे! डरो!", VIL),
    { shot: "ice_melts", text: "उसकी ताक़त टूटी, तो बर्फ़ भी पिघलने लगी!" },
    say("भीमा", V.bheema, "heroes_free", "गोलू! तुमने पूरे शहर को जगा दिया!"),
    // ---- the final battle ----
    { shot: "toofan_returns", text: "और उस दिन, तीस साल बाद… तूफ़ान वापस आया!" },
    say("दादाजी", V.dadaji, "team_line", "रक्षक दल… सब एक साथ!"),
    { shot: "final_attack", text: "बिजली की चमक, भीमा का मुक्का, परी की ढाल, और दादाजी का तूफ़ान!" },
    { shot: "villain_tiny", text: "विनाशक इतना छोटा हो गया… कि मेरी हथेली पर समा गया!" },
    say("विनाशक", V.tiny, "tiny_beg", "मुझे छोड़ दो! मैं… मैं तो ख़ुद डर गया!"),
    say("गोलू", V.golu, "golu_kind", "जाओ। पर फिर कभी किसी को डराना मत।"),
    { shot: "villain_flees", text: "और विनाशक, अपनी छोटी सी तश्तरी में बैठकर भाग गया!" },
    // ---- the ending ----
    { shot: "sunset_win", text: "सूरज ढला… पर इस बार शहर जमा नहीं। शहर जीत गया!" },
    say("भीमा", V.bheema, "golu_badge", "गोलू, आज से तुम रक्षक दल के सबसे छोटे हीरो हो!"),
    say("बिजली", V.bijli, "golu_emblem", "और ये लो… तुम्हारा अपना निशान!"),
    say("दादाजी", V.dadaji, "dadaji_moral", "याद रखना बेटा। सुपरपावर हाथों में नहीं, दिल में होती है। और सबसे बड़ी ताक़त है… साथ खड़े होना।"),
    { shot: "night_eyes", text: "पर उसी रात… आसमान में एक नहीं, सौ लाल आँखें चमक उठीं।", pause: 0.3 },
    say("विनाशक", V.villain, "villain_voice", "मैं… अकेला नहीं हूँ।", VIL),
    say("गोलू", V.golu, "final_question", "अगर आपके पास एक सुपरपावर होती, तो आप कौन सी चुनते? कमेंट में बताओ!"),
  ],
};
