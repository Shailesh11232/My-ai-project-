// Story — "मेहमान पाँच मिनट में आने वाले थे, और मिठाई की प्लेट खाली।"
// Guests arrive in 5 minutes and their sweets are gone: little brother is blamed, sugar-banned grandpa ate them, and the guests bring back mom's own re-gifted box. Original script. Each line = one voice clip; `shot` = camera setup in mehmaan_mithai.shots.js.
export const STORY = {
  name: "mehmaan_mithai",
  out: "in_this_town_mehmaan_mithai_hindi.mp4",
  endCard: "घर का मिठाई चोर कौन?",
  voice: { engine: "edge", name: "hi-IN-SwaraNeural", rate: "+15%", pitch: "+12Hz" },
  sound: (shots) => {
    const at = (id, re) => { const s = shots.find((x) => x.id === id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sparkles: [at("guests_box", /^डिब्बा/), at("box_label", /^लिखावट/)],
      poofs: [at("dadaji_crumb", /^बर्फी/), at("doorbell", /^घंटी/)],
      hopefulAt: shots.find((s) => s.id === "guests_box").lineStart - 0.3,
    };
  },
  lines: [
    { shot: "empty_plate",  text: "मेहमान पाँच मिनट में आने वाले थे, और मिठाई की प्लेट खाली।" },
    { shot: "golu_blame",   text: "मम्मी ने छोटे गोलू को घूरा, मुँह पर चाशनी लगी थी।" },
    { shot: "golu_cry",     text: "गोलू रोया, “मैंने तो खाली प्लेट चाटी!” तो खाई किसने?" },
    { shot: "dadaji_crumb", text: "तभी दादाजी आए, मूँछ पर बर्फी, उन्हें तो मीठा मना है।" },
    { shot: "doorbell",     text: "दादाजी मुस्कुराए, “मैं भी तो मेहमान हूँ,” और तभी घंटी बजी।" },
    { shot: "guests_box",   text: "मम्मी पसीने में, पर मेहमान मिठाई का डिब्बा लाए थे।" },
    { shot: "box_label",    text: "डिब्बे पर मम्मी की लिखावट थी, “दादाजी से छुपाना!”" },
    { shot: "dadaji_sting", text: "हमारा ही दिवाली वाला डिब्बा लौटा, और दादाजी ढक्कन खोल चुके थे।" },
  ],
};
