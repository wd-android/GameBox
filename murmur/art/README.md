# Murmur art

Murmur's gouache art. Every picture is drawn in code as SVG with dry-brush filters, then baked to WebP.

    npm ci --prefix murmur/app            # once, for the title font
    node murmur/art/src/bake.mjs          # everything: game art, poster, icons, splash screens
    node murmur/art/src/bake.mjs '^sky'   # only pictures whose names match (skips icons and splash screens)

It needs Playwright with Chromium, and Python with Pillow.

| File | Holds |
|---|---|
| `src/paint.mjs` | Palette and the brush filters |
| `src/scene.mjs` | Birds, hazards, roost tree, skies, towers, the starling, poster and icon |
| `src/bake.mjs`, `src/pack.py` | Rendering, WebP and the native icon and splash sizes |
| `marketing/` | Poster (1080 x 1920) and store icon (1024 x 1024) |

**Colour carries meaning.** Chartreuse is the player's flock, amber is good (strays, thermals, lit trees), coral is danger and nothing else in the sky.

Hazard pictures are drawn to the sizes that bite in `app/src/sim/flight.ts`: a cloud's coral edge sits on its radius. If a frame in `bake.mjs` changes, change `FRAME` in `app/src/render/skyView.ts` too. A new sky needs an entry in `SKY` (`scene.mjs`) and one in `SKIES` (`app/src/game/progress.ts`) with the same id.
