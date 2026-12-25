# VideoVault AI: company ka 3D office

Ek website jisme aapke AI agents kaam karte dikhte hain: 3D office, task board, approvals, activity log, reports. Kaam ka dhaancha hai: **task banta hai → Kuku agent ko deti hai → agent kaam karta hai → Kuku check karti hai → aap approve karte ho → poora.** Har kadam log hota hai aur log badla ya mitaya nahi ja sakta.

## Laptop par chalao

Node.js 22.13 ya naya chahiye. Koi `npm install` nahi.

```bash
cd ai-company
cp .env.example .env      # OWNER_PASSCODE bharo (kam se kam 10 akshar)
npm start                 # http://localhost:8787
```

`GEMINI_API_KEY` bharte hi Script Writer, Sales Agent aur Kuku ka review chalne lagta hai. Bina keys ke website khulti hai aur batati hai kya judna baaki hai. Laptop band to office band: 24 ghante ke liye neeche "Internet par daalo" dekho.

## Gmail jodo

1. [Google Cloud Console](https://console.cloud.google.com/) mein project chuno (YouTube wala project bhi chalega) aur **Gmail API** enable karo.
2. OAuth consent screen: apna Gmail daalo. App ko **"In production"** par rakho. "Testing" mein Google token 7 din baad band kar deta hai. Login par "unverified app" ki warning aayegi, kyunki app aapki apni hai.
3. Credentials → Create OAuth client → **Desktop app**. Client ID aur secret `.env` mein daalo, `OWNER_EMAIL` bhi.
4. `npm run gmail` chalao, link kholo, login karo. Token `.env` mein save ho jaata hai.

Permission sirf do hain: mail padhna aur mail bhejna. Delete ya edit ki permission nahi maangi jaati.

**Kuku ko mail se order do.** Apne hi Gmail se khud ko mail bhejo:

| Mail | Kya hoga |
|---|---|
| Subject `[AI-COMPANY][Content] NEW Diwali ki kahani` | Naya task, mail ka text uska brief |
| Status mail ka reply, pehli line `APPROVE` | Task approve |
| `REJECT wajah` ya `CHANGES kya badalna hai` | Reject, ya agent dobara karega |

Client wala mail mail se approve nahi hota, sirf website se, taaki aap dekh kar bhejo.

## Safety

- Client ko mail tabhi jaata hai jab aap website par us draft ko approve karo. Client ka address sirf aap daal sakte ho. `{{NAME}}` jaisi khaali jagah ho to mail rukta hai. Din mein 5 se zyada nahi.
- Admin Agent Gmail se sirf bhejne wala aur subject dekhta hai, AI use nahi karta. OTP wale mail sirf gine jaate hain.
- Agents paisa kharch nahi kar sakte: unke paas aisa koi tool hai hi nahi. AI ki roz ki limit `config/company.json` mein hai.
- Keys sirf `.env` ya Cloudflare secrets mein. Yeh repo public hai, isliye tasks aur mails database mein hain, Git mein nahi.

## Naya agent jodo

`config/agents.json` mein ek entry likho. 3D office mein desk aur avatar apne aap mil jaata hai (ek floor par 6 tak).

```json
{ "id": "followup", "name": "Follow-up Agent", "role": "Client follow-ups", "roleHi": "फॉलो-अप", "dept": "sales",
  "type": "ai", "makes": "email", "approval": "always", "job": "Purane clients ke liye chhota follow-up mail.",
  "tools": ["ai", "gmail-client-after-approval"], "rules": ["80 shabd se kam."] }
```

`type`: `ai` (Gemini), `rules` (sirf code), `manual` (insaan ya Claude Code karega), `pipeline` (GitHub Actions wala). `makes` batata hai output kaisa hoga (`script`, `email`); naya tarah ka output `core/work.mjs` ke `SCHEMAS` mein jodo. Agent ko instructions is order mein milte hain: company rules → department rules → agent rules → task.

**Sabse pehle yeh bharo:** `config/company.json` mein TokenWale, PrintParchi aur Gaon360 ke `about` aur `facts` (daam bhi). Khaali hone par Sales Agent `{{...}}` chhodta hai, facts banata nahi.

## Internet par daalo (Cloudflare, free plan)

```bash
npx wrangler login
npx wrangler d1 create ai-company        # jo database_id mile use wrangler.jsonc mein daalo
npx wrangler secret put OWNER_PASSCODE   # isi tarah: GEMINI_API_KEY, OWNER_EMAIL,
                                         # GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN
npx wrangler deploy
```

Office har 10 minute mein khud kaam karta hai. Laptop aur Cloudflare dono ek saath Gmail ke saath mat chalao: dono ka database alag hai, order do baar chal jaayega.

## Folders

```
config/   company, departments, agents (yahan badlav karo)
core/     workflow engine, Gmail, Gemini, API
server/   laptop wala server + Cloudflare worker
web/      website aur 3D office
demo/     sample data wala demo
data/     laptop ka database (Git mein nahi jaata)
tests/    npm test, npm run test:browser
```

Content floor ke Research, Voice, Render, Publisher aur Analytics agents purani GitHub pipeline chalati hai. Office mein unka status roz ke schedule se dikhta hai, live jaankari nahi hai. 3D models: Polyfork, CC BY 4.0 (`web/vendor/MODELS.md`).
