# VideoVault Office Dashboard

3D office jahan 9 agents India time ke hisaab se kaam karte dikhte hain, aur neeche Instagram, YouTube aur pipeline ke numbers.
Koi build step nahi, koi install nahi. Sirf files.

```
index.html, css/, js/     code
vendor/, fonts/           Three.js, 3D props (Polyfork, CC BY 4.0) aur Baloo 2 font. CDN nahi chahiye
data/data.json            <- saare numbers aur schedule yahan
scripts/serve.mjs         local server
scripts/fetch-data.mjs    Instagram + YouTube se naye numbers lata hai
tests/                    tests
```

## Office mein kya kar sakte ho

- Ungli ya mouse se ghumao, do ungli se zoom karo. `1` se `4` button us floor par le jaate hain, `Sab` poora office dikhata hai.
- Kisi bhi agent par tap karo: camera paas jaata hai aur uska card khulta hai.
- Laal publish button, chai machine, boat, sign aur paani par bhi tap karke dekho. Laal button sirf confetti hai, kuch post nahi karta.
- `Tour` camera ko khud ghumata hai. Pause button sab rok deta hai. Phone mein "Reduce motion" on ho to office ruka hua khulta hai, play dabao.

## Laptop par chalao

Pehle [Node 22](https://nodejs.org) install karo, phir terminal mein:

```bash
cd videovault-dashboard
node scripts/serve.mjs        # phir http://localhost:8080 kholo
```

`index.html` par double-click mat karo: browser `file://` se data.json nahi padhta.

## Time badal kar test karo

| URL | Kya hoga |
|---|---|
| `?demo=10:50` | Aaj 10:50 AM ka office |
| `?demo=mon-10:05` | Monday 10:05 AM (weekly report) |
| `?demo=2026-12-31T19:45` | Exact din aur time |
| `?demo=time` | Poora din 2 minute mein |

Page par slider se bhi time ghuma sakte ho.

## data.json update karo

`data/` code se alag hai, isliye code update aapka data nahi badalta.

| Hissa | Kaun badalta hai |
|---|---|
| `company`, `schedule` | Sirf aap |
| `instagram`, `youtube`, `daily`, `runs`, `updatedAt` | GitHub Action, ya aap khud |

- Number pata nahi? `null` likho. Page "Data pending" dikhayega.
- Time India time mein, 24-hour: `"19:45"`.
- `schedule.since`: is din se pehle ke runs par "late" nahi likha jata, kyunki tab target alag the.
- `schedule` sirf dashboard badalta hai. Asli pipeline ka time `youtube-agents/config/channel.yaml` aur cron-job.org mein hai.
- Khula page har 5 minute mein file dobara padhta hai.

## API se apne aap numbers

`.github/workflows/dashboard-data.yml` har pipeline run ke baad aur har 4 ghante mein chalta hai. Yeh wahi GitHub Secrets use karta hai jo pehle se hain:
`IG_USER_ID`, `IG_ACCESS_TOKEN`, `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`.
Keys kabhi code ya website mein nahi jaati. Ek service fail ho to uske purane numbers rehte hain aur run laal dikhta hai.

- Workflow file `main` branch par honi chahiye, tabhi chalti hai.
- Pehli baar: GitHub -> Actions -> Dashboard data -> Run workflow.
- Instagram views ke liye token mein `instagram_business_manage_insights` permission chahiye.
- YouTube Analytics lagbhag 3 din peeche chalta hai, isliye aakhri din "pending" dikhte hain.

## Free deploy

**Cloudflare Pages:** Workers & Pages -> Create -> Pages -> Connect to Git -> yeh repo. Phir
Production branch `main`, Framework preset `None`, Build command khaali, Root directory `videovault-dashboard`, Build output directory `/`.

**Netlify:** Add new site -> Import from Git -> yeh repo. Base directory `videovault-dashboard`, Build command khaali, Publish directory `videovault-dashboard`.

Dono mein `main` par har naya commit (data ka bhi) site ko apne aap update karta hai. Website public hoti hai: jo numbers page par hain, sab dekh sakte hain.

## Tests

```bash
npm test                 # schedule aur API logic
npm run test:browser     # asli browser mein page (Playwright chahiye)
```
