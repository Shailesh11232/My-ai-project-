# Director log: mehmaan_mithai

Render note: cdn.jsdelivr.net (three.js) is blocked in this sandbox. Stills were rendered from a scratchpad mirror of blocky/
with scene.html pointing at a local npm copy of three@0.160.0 (GPU=0, Chromium 1243). Project files are unchanged apart from
stories/mehmaan_mithai.shots.js. Outputs go to work/mehmaan_mithai/.

## Round 1
- empty_plate: camera far too close; the plate covers the frame and mom's face is cut off on the left.
- golu_blame: too close; mom is cut off and seen in profile, and Golu's body sits behind the caption.
- golu_cry: the plate covers Golu's face.
- dadaji_crumb: extreme close-up and the poof hides the face.
- doorbell: kitchen part too close (grandpa cut off); the street part used a porch with the fence in the way.
- guests_box: dark, and so close that no face is readable.
- box_label: mom's hands cover her face; the caption overlaps the label.
- dadaji_sting: the open lid stands up and hides grandpa; the shot is too close.

## Round 2
Fixes: pulled every camera back (a 9:16 frame is only about 0.39x the distance wide), smaller plate, moved the door scene to the gate of house doors[2] (no lamp post in the way) with a doorbell pillar, lid now opens flat backwards.
- empty_plate: OK (mom slightly cut on the left).
- golu_blame: OK.
- golu_cry: OK.
- dadaji_crumb: OK.
- doorbell: kitchen part OK; street part too close, and tf1's box hides her face.
- guests_box: tf1's box and mom's arm hide mom's face; tf2 cut off.
- box_label: OK; the label reads clearly.
- dadaji_sting: the pan passes behind mom's head; grandpa's arm covers his face.

## Round 3 (edge stills 23.6-40.4)
- doorbell street: box label visible too early and the box covers tf1's face, so the box is now carried at waist height with the label turned away.
- guests_box: mom's arm wiping sweat covers her face, so it is now a shock pose with bigger sweat drops; tf2 brought in.
- dadaji_sting: replaced the pan with a hard cut to grandpa; the barfi hand is lowered to chin height. Group shot widened.

## Round 4 (final)
- empty_plate: OK. Medium two-shot of the shocked mom holding up the empty plate (crumbs) and the shocked kid; mom's arm slightly cut on the left.
- golu_blame: OK. Mom glares (angry brows, open mouth) and points; Golu has syrup around his mouth.
- golu_cry: OK. Opens on a crying close-up with the licked plate, then pulls back to the shocked mom and kid on "किसने".
- dadaji_crumb: OK. Grandpa walks in, then on "बर्फी" a punch-in to a close-up with barfi on his moustache, a scale pop and a small poof.
- doorbell: OK. Kitchen three-shot (grandpa smiling, mom shocked, Golu), then a cut on "घंटी" to the night gate: tf2 presses the bell on the gate pillar, tf1 holds the box.
- guests_box: OK. Night gate: sweating, shocked mom with the guests and the sweets box; sparkle on "डिब्बा".
- box_label: OK. Close shot of the box label "दादाजी से छुपाना!" in the upper middle of the frame, shocked mom behind it, sparkle on "लिखावट".
- dadaji_sting: OK with a small flaw. Relieved group, then a hard cut to grandpa laughing behind the open box with barfi in hand. The end card overlaps the box top, not his face. His face looks a little washed out because he is close to the kitchen lamp.

## Follow-up fix (coordinator request)
- empty_plate: mom 0.3 further right, kid's arms narrower, push-in now from z+17.8 to z+16.2. Mom (with the plate) and the kid stay fully in frame at 0.6 s, 2.36 s and 4.6 s, with faces in the upper-middle. OK.
- dadaji_sting: the kitchen lamp is dimmed to 110 for this shot only (env() resets it every frame), and grandpa now stands at z-4.6 with the open box at z-1.6. His skin tone is normal and the laughing face reads clearly; the end card sits below his face. OK.
