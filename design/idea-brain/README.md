# Idea Brain: handoff

A brain-shaped cluster of 20 framed tiles that flip like dice, one to three at a time. Plain ES modules plus one CSS file. No build step, no dependencies, no API keys.

## Add it to your site
1. Copy the `idea-brain/` folder next to your pages (GitHub Pages works as is).
2. In your page `<head>`: `<link rel="stylesheet" href="idea-brain/idea-brain.css">`
3. Where it should appear: `<div id="idea-brain" style="--ib-max: 820px"></div>`
4. Before `</body>`:
```html
<script type="module">
  import { mountIdeaBrain } from './idea-brain/idea-brain.js';
  mountIdeaBrain(document.getElementById('idea-brain'));
</script>
```
Modules need http(s), so test with `python3 -m http.server`, not by double-clicking the file.

## Swap ideas / images (`ideas.js`)
- Cover images live in `assets/tiles/<id>.webp`. Replace the file, keep the name.
- Add or reorder faces per tile. For real work: `{ src:'img/my-wireframe.webp', title, category, caption, alt }`.
- Without `src`, a face is generated: `motif` is one of wireframe, line, bars, iso, flow, funnel, kanban, ab, journey, device, radar, heat.
- A broken or slow `src` falls back to the generated face for that idea, so a tile is never blank.

## Tune motion (`scheduler.js` DEFAULTS, `quality.js` TIERS)
- `minGap` / `maxGap`: ms between scheduler ticks (900 to 2400).
- `cooldown`: ms before the same tile can flip again (6500).
- `maxPicks` / `maxConcurrent`: per tick and at once (3).
- Flip duration and angles: the keyframes in `flip()` in `idea-brain.js`.

## Tune effects
- `mountIdeaBrain(el, { quality: 'auto' | 'full' | 'medium' | 'low', ambient: true })`
- `auto` starts at full on capable devices and steps down if frame times stay above 24ms. Returned handle: `pause()`, `play()`, `setQuality(q)`, `flip(id)`, `destroy()`.
- Full: shadows, sheen, ambient nodes, pointer tilt. Medium: shadows only. Low: bare flips, one at a time.

## Layout (`layout.js`)
Pixel boxes and connector lines measured from your reference sketch. Edit a tile's x, y, w, h to move it. `n` lists neighbours that must not flip together.

## Accessibility
Pause/Play button, tiles are keyboard-focusable buttons, label shows on hover or focus or tap, reduced-motion users start paused and get a crossfade instead of a 3D roll.

## Tests
`node tests/scheduler.test.mjs`
