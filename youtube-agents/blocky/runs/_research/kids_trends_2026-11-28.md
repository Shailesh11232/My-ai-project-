# What gets views in kids' Shorts — YouTube data, 28 Nov 2026

Source: YouTube Data API (`yt_research.mjs`), Shorts published in the last 30 days, region IN, safe search.
Hindi: 12 searches, 259 unique videos (`hindi_30d.json`). English: 8 searches, 171 videos (`english_30d.json`).
Numbers are search results ranked by views, so they show what the winners look like, not averages of all uploads.

## 1. Theme -> median views (Hindi, from title/tags)
| Theme | Videos | Median views |
|---|---|---|
| Rhymes / baal-geet (song) | 31 | **3.9M** |
| Funny / comedy (😂, masti) | 28 | **3.9M** |
| Animals (bhalu, haathi, khargosh, sher) | 24 | **3.9M** |
| Horror / bhoot (not for us) | 23 | 1.8M |
| Festival (Diwali etc.) | 14 | 1.5M |
| School life | 9 | 1.3M |
| Poor -> success / garib twist | 19 | 1.3M |
| Moral story | 44 | 0.5M |
| Emotional / sad | 66 | 0.4M |

"Made for kids" videos: median 2.6M vs 1.2M for others (Hindi); 9.7M vs 3.0M (English).
Search topic medians: "hindi kids animation" 6.2M, "hindi rhymes" 3.5M, "moral story hindi" 3.0M,
"hindi cartoon" 2.6M, "emotional cartoon story" 1.4M, "3d animation kahani" 1.4M.

## 2. Biggest winners (views per day)
- Golu Tv Rhymes — "आज मंगलवार है 🤒 मम्मी को बुखार है" — 71.5M, 29s (rhyme about the family, day-of-week).
  Copies by ZappyToons ("Aaj Mangalwar Hai, Papa aur Bhaiya beemar hain") also 11-14M: the *format* repeats.
- MeetCartoonKids — "Chiku Piku Ke School Jaane Ke Bahane 😂🎒" — 26.6M, 81s (recurring duo, school comedy).
- Kids Land — "Bhago Bhalu agaya", "Bablo Bhai Bhalu" — 22-33M, 23-44s (recurring cartoon series, animal).
- Nanhi Duniya — "पापा का कुकिंग मिशन फेल! 😂🍳" — 15.4M, 65s (family kitchen comedy, named kids).
- Tinny tool world — "🐰 चालाक नन्हा खरगोश | बच्चों की मजेदार कहानी" — 15.7M, 63s (animal moral, clever twist).
- Katha AI Studio — "रोते हुए परिवार की बन गई खुशियों वाली दिवाली! 🥺🪔" — 41.5M, 101s (festival + emotional twist).
- Kids Cartoon Tv — "Sunehri Patang Ka Raaz 🪁😱 | Sandu Mandu | 3D Hindi Animation" — 9.8M, 45s (3D, mystery hook, duo).
- English side: short learning songs (shapes, opposites, sharing, safety) and silly songs dominate (10-80M, 15-60s).

## 3. Patterns
1. **Recurring named characters / series** win (Chiku-Piku, Sandu-Mandu, Bhalu, Golu). Viewers come back for the
   same faces. Our one-off "In this town" stories have no named hero in the title.
2. **Funny beats sad.** Comedy and silly situations have ~8x the median of "emotional/moral" in this data.
   Emotional works when it is tied to a festival or a big twist (Diwali family 41M), not on its own.
3. **Simple, everyday kid situations**: excuses to skip school, papa cooks and fails, mummy is sick, baby crying,
   a lost kite. Titles name the situation + 1-2 emojis (😂🎒, 🤒, 🪁😱).
4. **Length**: Hindi winners span 20-180s; no penalty for 60-90s. English winners are shorter (15-60s).
5. **Rhymes/songs are the biggest single format**, but they need a sung track (our TTS cannot sing).
6. **Horror is big but off-limits** for us (kid-safe rule).

## 4. Our channel
Channel "Video Vault": 9 subscribers, 39 videos, mostly GTA 6 / streamer clips. Our "In this town" videos got
25 and 6 views. YouTube recommends Made-for-kids Shorts by channel audience; a kids' story mixed into a
gaming-clips channel gets almost no push. **Strong recommendation: a separate kids channel** (yt-shorts-automation
supports `--account kids` for a second login).

## 5. What we can make with the current 3D pipeline (best fit first)
1. **Funny family/school series with a named duo** (e.g. two brothers "Chintu-Mintu" = kid + leo, with mummy,
   papa/grandpa). Episodes: school excuses, papa's cooking fail in the kitchen, grandpa vs mobile phone,
   who ate the laddoo. 40-70s, 😂 titles, same intro line every episode. All sets/cast already exist.
   Needs: comedic timing, a series title in every video, maybe a papa character (one `character()` line).
2. **"In this town" + festival or big twist** (what we do now) — keep, but always tie to an occasion
   (Christmas, New Year, Makar Sankranti kites in Jan) and put a named hero in the title.
3. **Animal moral stories** (clever rabbit, lazy bear) — high views, but needs blocky animal models in scene.html
   (new work, box-built animals are doable).
4. **Rhyme-style day-of-the-week / counting chant** — biggest format, but needs a sung or rhythmic music track;
   TTS recitation over a beat would be a weak copy. Later, if we add a singing voice.
