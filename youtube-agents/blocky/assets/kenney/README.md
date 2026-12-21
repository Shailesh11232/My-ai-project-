# Kenney assets

Free game assets by Kenney (https://kenney.nl/assets), used in the blocky "In this town" videos.
Every pack is public domain (CC0, see each `License.txt`): free for commercial use, including monetized videos,
and no credit is needed. Don't use the Kenney logo on its own.

| Folder | Pack | What it's used for |
|---|---|---|
| `furniture-kit/` | Furniture Kit | the kitchen (counter, sink, stove, fridge, wall cabinets, TV corner) and props for shots |
| `food-kit/` | Food Kit | food on the counter and props for shots (cake, sweets, fruit, plates, cups) |
| `city-kit-suburban/` | City Kit (Suburban) | street trees, planters, stone paths and the back row of houses |
| `impact-sounds/` | Impact Sounds | recorded sound effects (`sfx` in a story's `sound`) |

Only the files the renderer uses are kept: the GLB models (plus the `Textures/colormap.png` some packs' models
point at) and the OGG sounds.

## How they are used
- `scene.html` loads every model listed in `index.js` and adds the set dressing (kitchen and street).
  Shots get `kit(name, opts)` and `kitProp(name, opts)`; see `.claude/agents/shot-director.md`.
- `audio.mjs` mixes the sounds: `sfx: [{ t, name: "impactWood_medium" }]` in `STORY.sound`; see
  `.claude/agents/story-writer.md`.
- To render the old code-built town (no models and no Kenney set dressing): `KENNEY=0 node build.mjs`, or
  `kenney: false` in a story. A story's `sfx` sounds still play.

## Adding a pack
1. Download it from its page on kenney.nl.
2. Models: copy its GLB files into `<pack-name>/models/` (and `Textures/colormap.png` into
   `<pack-name>/models/Textures/` if the pack has one). Sounds: copy the OGG files into `<pack-name>/audio/`.
3. Copy its `License.txt` and check that it says CC0.
4. Run `node assets/kenney/make_index.mjs` (from `youtube-agents/blocky/`) so the renderer sees new models,
   and add a default scale for a model pack to `KIT_S` in `scene.html`.
