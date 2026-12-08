// Run: node tests/scheduler.test.mjs
import { createScheduler } from '../scheduler.js';
import { TILES } from '../layout.js';
import { TIERS } from '../quality.js';
import assert from 'node:assert/strict';

function seeded(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

for (const [tier, lim] of Object.entries(TIERS)) {
  const s = createScheduler(TILES, lim, seeded(42)); const nb = new Map(TILES.map((t) => [t.id, new Set(t.n)]));
  let now = 0, maxActive = 0, flips = 0, ends = []; const lastStart = new Map(); const per = new Map();
  for (let i = 0; i < 20000; i++) {
    now += s.gap();
    ends = ends.filter(([t, id]) => (t <= now ? (s.end(id), false) : true));
    const picks = s.pick(now);
    assert(picks.length <= lim.maxPicks, 'picks cap');
    for (const a of picks) for (const b of picks) if (a !== b) assert(!nb.get(a).has(b), `adjacent picks ${a}/${b}`);
    for (const id of picks) {
      assert(now - (lastStart.get(id) ?? -1e9) >= s.opts.cooldown, 'cooldown');
      s.begin(id, now); lastStart.set(id, now); ends.push([now + 1100, id]); flips++; per.set(id, (per.get(id) || 0) + 1);
    }
    maxActive = Math.max(maxActive, s.activeCount);
    assert(s.activeCount <= lim.maxConcurrent, 'concurrency cap');
    assert(s.activeCount < TILES.length, 'never all tiles at once');
  }
  assert(per.size === TILES.length, 'every tile eventually flips');
  console.log(`${tier}: ok  flips=${flips}  maxActive=${maxActive}  tilesUsed=${per.size}/${TILES.length}`);
}
