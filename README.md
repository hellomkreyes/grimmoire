# The Grimmoire

A witch's grimoire you stand inside. Light the magic circle, look around the room, and look all the way up.

Lives at [grim.chibimuere.com](https://grim.chibimuere.com). Made by M.K. Muere, coded with Claude.

## Run it

There is no build step. The site is the `site/` folder, exactly as it is served.

```sh
npm start   # http://localhost:4190
npm install && npm test   # opens every chapter on desktop and phone, with axe
```

## Where things are

| Want to change | Open |
| --- | --- |
| What a chapter says | `site/index.html`, one `<section class="scr">` per chapter |
| What the little machines answer back | `site/js/pages.js` and the end of `site/js/room.js` |
| Which sites have a hexagon, and which are open | `SITES` in `site/js/walls.js` |
| The order of the chapters around the room | `LOW` in `site/js/walls.js` |
| The pictures in the website hexagons | `site/img/` |
| Aura Farming 101, at `/aura-farming/` (words in `content.js`; uses Three.js and GSAP from `lib/`) | `site/aura-farming/` |
| The Salt Séance sound pad, at `/salt-beat/` | `site/salt-beat/index.html` (one file, its font inside it) |
| Sacred Geometry, at `/sacred-geometry/` | `site/sacred-geometry/`: words in `figures.js` and `notes.js`, music in `sound.js`, paint in `light.js` |
| The magic circle, the hexagons and the binary | `site/js/shaders.js`, `site/js/pictures.js` |
| How you move and look around | `site/js/room.js` |
| The sound (all made in the browser, no files) | `site/js/sound.js` |

The scripts are plain ones and share a scope, so the order at the bottom of `index.html` matters.

To open a "Not open yet" hexagon, give its row in `SITES` an address.

## Deploying

Merging to `main` publishes `site/` to GitHub Pages.

## Licences

Fonts are under the SIL Open Font License; each licence sits beside its font in `site/fonts/`.
