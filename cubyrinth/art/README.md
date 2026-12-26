# Cubyrinth art

An original beach city at sunset and by night. The backdrops are drawn in code as SVG and baked to WebP; the cube is lit live by the game.

    npm ci --prefix cubyrinth/app              # once
    node cubyrinth/art/src/bake.mjs            # everything: backdrops, Home pictures, poster, icons, splash screens
    node cubyrinth/art/src/bake.mjs layers     # backdrops only
    node cubyrinth/art/src/bake.mjs hero       # Home pictures only
    node cubyrinth/art/src/bake.mjs sierra     # the mountain valley backdrop only

It needs Playwright with Chromium, and Python with Pillow. The Home pictures, poster and icon are photographs of the real cube, taken with the game's own renderer, so bake again after changing how the cube looks.

| Where | What |
|---|---|
| `src/scene.mjs` | Sky and sea, city, palms, and the title lettering. `LOOK` holds both palettes |
| `src/sierra.mjs`, `backdrops/` | A mountain valley at sunset, as an alternative backdrop. The ridge and snow are traced from a photograph. The game does not use it yet |
| `marketing/` | Poster (1080 x 1920) and store icon (1024 x 1024) |
| `../app/src/render/materials.ts` | Each cube material: floor, walls, neon, lights and what the ball reflects |
| `../app/src/render/look.ts` | The shading painted into the floors, and the reflections |
| `../app/src/ui/backdrop.ts` | How far each layer slides as the cube tilts |
