// Pure scheduling logic. No DOM, no timers: unit-testable and deterministic with a seeded rng.
// The driver asks `pick(now)` once per jittered tick; the scheduler returns 0..k tile ids.
export const DEFAULTS = { minGap: 900, maxGap: 2400, maxPicks: 3, maxConcurrent: 3, cooldown: 6500 };

export function createScheduler(tiles, opts = {}, rng = Math.random) {
  const o = { ...DEFAULTS, ...opts };
  const nb = new Map(tiles.map((t) => [t.id, new Set(t.n)]));
  const last = new Map(); // id -> last flip start (ms)
  const active = new Set(); // ids flipping now
  const blocked = new Set(); // ids paused by hover/focus

  const gap = () => o.minGap + rng() * (o.maxGap - o.minGap);
  const touches = (id, set) => { for (const o2 of set) if (o2 === id || nb.get(id).has(o2)) return true; return false; };

  function pick(now) {
    const room = Math.min(o.maxPicks, o.maxConcurrent - active.size);
    if (room <= 0) return [];
    const want = 1 + Math.floor(rng() * room);
    const pool = tiles.map((t) => t.id).filter((id) => !active.has(id) && !blocked.has(id) && now - (last.get(id) ?? -1e9) >= o.cooldown);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const chosen = [];
    const keepOut = new Set(active);
    for (const id of pool) {
      if (chosen.length >= want) break;
      if (touches(id, keepOut) || touches(id, new Set(chosen))) continue;
      chosen.push(id);
    }
    return chosen;
  }
  return {
    gap, pick, opts: o,
    begin(id, now) { active.add(id); last.set(id, now); },
    end(id) { active.delete(id); },
    block(id, on) { on ? blocked.add(id) : blocked.delete(id); },
    get activeCount() { return active.size; },
    setLimits(p) { Object.assign(o, p); },
  };
}
