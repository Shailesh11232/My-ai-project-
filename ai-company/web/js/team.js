// How everyone looks and talks. Who works here comes from config/agents.json.
const LOOKS = {
  shailesh: {
    lines: ["Aaj 2 kahaniyan, dono hit!", "Team, mast kaam!", "1,000 subscribers pakka!"],
    busy: ["Report dekh raha hoon.", "Approved! Aage badho."],
    look: { skin: '#c98d5e', hair: '#1d1512', top: '#24406e', legs: '#1b2c4d', style: 'short', tie: '#ffd60a', collar: '#ffffff' } },
  kuku: {
    lines: ["Schedule set hai, tension mat lo.", "Next post 12:45 ya 7:45!", "Kaunsi story lagaun?"],
    busy: ["Bas ek check aur.", "Quality pehle!"],
    look: { skin: '#dba274', hair: '#4a2140', top: '#d9447f', legs: '#3b2a4a', style: 'bun', headset: '#ffffff' } },
  research: {
    lines: ["Naya pattern mila!", "Yeh topic trend mein hai.", "Golu wali kahani chalti hai."],
    busy: ["Ideas dhoondh raha hoon!", "Ruko, kuch bada mila hai."],
    look: { skin: '#b97a4e', hair: '#2b1a12', top: '#3f9b63', legs: '#4b4034', style: 'curly', glasses: '#1b1b1b' } },
  script: {
    lines: ["Twist aakhri second mein!", "Hook 3 second mein chahiye.", "Golu ab kya karega?"],
    busy: ["Shhh... twist likh raha hoon.", "Ek din, is shahar mein..."],
    look: { skin: '#d79c6d', hair: '#33211a', top: '#f0b429', legs: '#7a4a2b', style: 'beret', hat: '#b8322f' } },
  claude: {
    lines: ["Tests pass!", "Bug mil gaya, fix bhi.", "PR ready hai."],
    busy: ["Pipeline par nazar hai.", "Code chal raha hai!"],
    look: { robot: true, skin: '#f3e6d8', top: '#d97757', legs: '#5a4a42', style: 'none' } },
  voice: {
    lines: ["Ek take aur!", "Namaste! Mic check.", "Awaaz kaisi lagi?"],
    busy: ["Recording chalu hai!", "Shhh, on air!"],
    look: { skin: '#c08256', hair: '#171013', top: '#1f9e9a', legs: '#26343f', style: 'long', headset: '#ff5a4e' } },
  render: {
    lines: ["Blocks hi blocks!", "Frame by frame, bhai.", "GPU garam hai, chai bhi."],
    busy: ["Render ho raha hai...", "Thoda aur, almost done!"],
    look: { blocky: true, skin: '#e0a878', hair: '#5b3a21', top: '#3d7be0', legs: '#2b3f8f', style: 'block' } },
  publisher: {
    lines: ["Button dabane ko ready!", "12:45 aur 7:45, yaad hai.", "Upload smooth hai."],
    busy: ["Upload chal raha hai!", "3... 2... 1..."],
    look: { skin: '#a9693f', hair: '#1a1210', top: '#e23b32', legs: '#33333b', style: 'cap', hat: '#e23b32' } },
  analytics: {
    lines: ["Views upar ja rahe hain?", "Data jhooth nahi bolta.", "Monday ko report milegi."],
    busy: ["Numbers gin raha hoon.", "Graph bana raha hoon!"],
    look: { skin: '#e0ad82', hair: '#6a6f78', top: '#7a5bd0', legs: '#2f2a45', style: 'short', glasses: '#ffffff', collar: '#ffffff' } },
  sales: {
    lines: ["Client ko value do, spam nahi.", "Follow-up kal karna hai.", "Ek call ho jaaye?"],
    busy: ["Proposal likh raha hoon.", "Approval ke bina kuch nahi bhejta."],
    look: { skin: '#cf9263', hair: '#2a1c16', top: '#1e7f5c', legs: '#2b3a34', style: 'short', tie: '#f0b429', collar: '#ffffff' } },
  admin: {
    lines: ["Bijli ka bill yaad hai?", "Naya job alert aaya.", "Har rupaye ka hisaab hai."],
    busy: ["Inbox chhaant raha hoon.", "OTP main kabhi nahi padhta."],
    look: { skin: '#dda578', hair: '#4b2e22', top: '#2f6fb0', legs: '#2c3140', style: 'long', glasses: '#1b1b1b' } },
};
const TOPS = ['#c2553b', '#5a7d2a', '#8a4fb0', '#2f7f95', '#b0457a'];
const one = [[-2.6, -0.6, 0.4], [2.4, -0.6, -0.1]], three = [[-3.6, -0.6, 0.45], [0, -0.6, 0.1], [3.5, -0.6, -0.15]];
const six = [[-3.8, 0.15, 0.12], [0, 0.15, 0], [3.8, 0.15, -0.12], [-3.8, -2.15, 0.08], [0, -2.15, 0], [3.8, -2.15, -0.08]];

/** Give every agent a face, a floor and a desk. A new agent in the config gets a free desk by itself. */
export function seat(state) {
  const people = [{ id: 'shailesh', name: state.company.owner, role: 'Owner', roleHi: 'मालिक', dept: 'admin', type: 'owner', job: 'Mission, budget aur aakhri approval.' }, ...state.agents], room = {};
  for (const p of people) (room[p.dept] ??= []).push(p);
  return people.map((p, i) => {
    const mates = room[p.dept], k = mates.indexOf(p), desks = mates.length <= 2 ? one : mates.length === 3 ? three : six, [x, z, ry] = desks[k % desks.length];
    const L = LOOKS[p.id] || { lines: ['Naya hoon, kaam batao!'], busy: ['Kaam chal raha hai.'], look: { skin: '#cf9263', hair: '#2a1c16', top: TOPS[i % TOPS.length], legs: '#2f3440', style: 'short' } };
    return { ...p, ...L, floor: state.departments.find(d => d.id === p.dept).floor, desk: { x, z, ry }, desks: mates.length };
  }).filter((p, i, all) => all.filter(q => q.dept === p.dept).indexOf(p) < 6);
}
