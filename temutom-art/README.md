# Temutom art

The neon art for *Temutom: Staff Management* and *Living with Temutom*. Every picture is drawn in code as SVG and baked to WebP, so any colour or shape can be changed and baked again.

    npm ci --prefix temutom/app        # once, for the title font (or temutom2/app)
    node temutom-art/src/bake.mjs 1    # Staff Management: temutom/app/src/assets/art, plus icons and splash screens
    node temutom-art/src/bake.mjs 2    # Living with Temutom, in the same way
    node temutom-art/src/bake.mjs 2 "place-|door-"   # only pictures whose names match

It needs Playwright with Chromium, and Python with Pillow.

| File | Holds |
|---|---|
| `src/lib.mjs` | Palette, and the rim-light filter: cyan from the left, magenta from the right |
| `src/cat.mjs` | Temutom: 11 bodies, 5 heads, 4 pairs of ears, arms and pads |
| `src/props.mjs` | 24 objects, demand icons, chore props, washing, the Hoover |
| `src/rooms.mjs`, `src/places.mjs` | Backgrounds, on the coordinates in each game's `content/` folder |
| `src/keyart.mjs` | Posters and icons |
| `src/sprites.ts` | The part that runs in the games. Both hold a copy: edit it here, then copy it to `temutom/app/src/ui/art/` and `temutom2/app/src/ui/scene/` |
| `marketing/` | Posters (1080 x 1920) and store icons (1024 x 1024) |

Eyes, tail, people, the dog and the visitor's hand are drawn live by the games, because they move. Bodies are drawn on the touch zones in `temutom2/app/src/sim/body.ts`: if one moves, move the other.
