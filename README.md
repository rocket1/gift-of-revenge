# The gift of revenge

A 3D browser game in four chapters. You hunt as an owl, sort the bones as a scientist, wake them as a witch, and then lead four small skeletons against the owl that ate them.

No build step. Open `index.html`, or serve this folder as a static site. The live site is a Render static site that publishes `main`: https://gift-of-revenge.onrender.com. After pushing, start a deploy from the Render dashboard (Manual Deploy) or its API.

| File | What it holds |
| --- | --- |
| `js/core.js` | Loop, input, scripted sequences, on-screen text, the heave ring |
| `js/audio.js` | All sound and music, synthesised |
| `js/geo.js`, `js/bones.js`, `js/creatures.js` | Models |
| `js/meadow.js`, `js/lab.js` | The two places |
| `js/act1-owl.js` to `js/act4-bones.js` | The chapters |
| `js/demo.js` | Demo mode |

Links to a chapter: `#owl`, `#scientist`, `#witch`, `#bones`.

Uses [three.js](https://threejs.org) r159 (MIT, see `lib/three-LICENSE.txt`).
