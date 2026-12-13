# Look references and upgrade backlog

References the human picked as "good 3D". Learn the technique, never copy the artwork, layout or footage.
Fetch new ones with Actions → **reference videos** (frames land in the `references` release; YouTube blocks the
GitHub servers, Instagram works).

| Reference | Numbers | What makes it work |
|---|---|---|
| scroll.engineer, Ducati grip estimate (Instagram) | 935 likes, 8 comments | Full-bleed real place (track at golden hour), not a tabletop. Bike already leaned over and moving in frame 1, motion blur on the asphalt. Thin cyan HUD drawn on the 3D: a ring on the tyre contact patch, a round gauge, mono labels ("REAR · EST.", "RECREATED"), a wireframe "math model" overlay. Warm orange grade, dark silhouetted foreground. |
| outwardanimates, tungsten rod from space (Instagram repost) | 4,664 likes, 87 comments | Cinematic scale shots, each with one italic line. Big numbers on screen that tick (100,000 kg, 3,000 km/h, a countdown "0:58.47 until impact"). Red tags that say what time is doing: "TIME FROZEN", "SLOW MOTION 1/600×". A cutaway "INSIDE THE ROD" with leader-line callouts naming parts. A scenario with stakes, told in order. |

## Backlog (the weekly look upgrade takes the top open item unless a competitor hit shows something better)

- [x] **Callouts (shipped as `Callout` in `src/Looks.tsx`):** a reusable leader line + label pinned to a 3D part (project the part's position to screen each
  frame), so the narrated part is named in the frame ("Intake valve", "Spark: 25,000 V").
- [x] **Time tags (shipped as `TimeTag` in `src/Looks.tsx`):** a small tag component, "SLOW MOTION 1/200×" or "TIME FROZEN", whenever the animation runs slower
  than reality (combustion, sparks, gear meshing). Honest and it says why the shot is slow.
- [x] **Live readouts (W49, `Readout` in `src/stage.tsx`, with an optional red "SLOW MOTION" style tag):** a number that counts with the animation (rpm, bar, °C, km/h) next to the part, big, with a
  small unit line under it.
- [x] **HUD lines (W51, `HudLine` + `ringPath` in `src/stage.tsx`):** thin glowing lines on the 3D: contact-patch ring, force arrows, flow paths, in one accent colour.
- [x] **Grade and depth (2 Dec):** backgrounds pre-blurred in their textures (blueprint wall, golden hills) as a fake
  depth of field, darker foreground and a vignette on both looks, soft 2048 shadows, brushed-metal roughness and stronger
  reflections on metal parts, a soft halo on HUD lines, a cool rim light on the blueprint set. No extra render pass:
  60 frames took 45 s against 46 s before.
- [x] **Multi-cylinder engines (W52, `EngineBank` in `src/stage.tsx`):** inline or V rows of cut-away cylinders on one
  crank, firing in turn, with per-cylinder shut-off (cylinder deactivation, sequential stories). Plus a generic
  `Motorcycle`. Only episodes that use them pay for the extra cylinders.
- [x] **Realistic sport bike (W53):** `kawasaki-zx25r` generated (`public/models/kawasaki-zx25r.glb`, green sport bike with four exhaust pipes; not used yet: the ZX-25R topic shipped in W53 before it). Open: a model per named product (Avanza, Super Cub, Ducati V4).
- [ ] **Out of the workshop:** for grip, braking and speed topics, a full-bleed road or track scene with the vehicle
  already moving in frame 1, instead of the bench. Changes the series look, so propose it in the report and wait for the human's OK.
