// Adaptive quality: sample frame times only while flips are running; downshift if sustained slow.
export const TIERS = {
  full:   { maxConcurrent: 3, maxPicks: 3 },
  medium: { maxConcurrent: 2, maxPicks: 2 },
  low:    { maxConcurrent: 1, maxPicks: 1 },
};
const ORDER = ['full', 'medium', 'low'];

export function initialTier() {
  const n = navigator, weak = (n.hardwareConcurrency && n.hardwareConcurrency <= 4) || (n.deviceMemory && n.deviceMemory <= 4);
  return weak ? 'medium' : 'full';
}

export function createMonitor(onDowngrade, { budget = 24, window = 40, strikes = 2 } = {}) {
  let raf = 0, prev = 0, n = 0, sum = 0, bad = 0, on = false;
  const loop = (t) => {
    if (!on) return;
    if (prev && t - prev < 250) { sum += t - prev; n++; } // ignore tab-switch gaps
    prev = t;
    if (n >= window) { bad = sum / n > budget ? bad + 1 : 0; n = sum = 0; if (bad >= strikes) { bad = 0; onDowngrade(); } }
    raf = requestAnimationFrame(loop);
  };
  return {
    start() { if (!on) { on = true; prev = 0; raf = requestAnimationFrame(loop); } },
    stop() { on = false; cancelAnimationFrame(raf); },
  };
}
export const nextLower = (t) => ORDER[Math.min(ORDER.indexOf(t) + 1, ORDER.length - 1)];
